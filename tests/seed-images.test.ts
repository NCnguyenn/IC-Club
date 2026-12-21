import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { expect, it, onTestFinished, vi } from "vitest";
import { seedMembers } from "../scripts/fixtures/club";
import { prepareImages, uploadImages } from "../scripts/seed-images";

const activityDir = "Anh-hoat-dong-CLB-Vi-mach-BTEC";
const awardDir = "Anh-vinh-danh-BTEC-da-sua-ten";
const awards = ["luong-minh-khang", "nguyen-phuoc-nghia", "tran-trieu-duy"];

async function sampleAlbum() {
  const root = await mkdtemp(join(tmpdir(), "club-images-"));
  onTestFinished(() => rm(root, { recursive: true, force: true }));
  for (const dir of ["members", activityDir, awardDir]) await mkdir(join(root, dir));

  const photo = await sharp({
    create: { width: 800, height: 480, channels: 3, background: "black" },
  }).withMetadata().jpeg().toBuffer();
  for (const n of ["08", "04", "18", "10", "11", "12", "09", "07", "20", "03", "02", "05", "19", "06", "01", "21"]) {
    await writeFile(join(root, activityDir, `${n}-Hoat-dong-CLB-BTEC.jpg`), photo);
  }
  // Phần đỏ giả lập vùng chứa thông tin riêng trên giấy vinh danh.
  const poster = await sharp({
    create: { width: 1920, height: 1080, channels: 3, background: "red" },
  }).composite([{
    input: { create: { width: 524, height: 475, channels: 3, background: "lime" } },
    left: 178, top: 210,
  }]).png().toBuffer();
  for (const { id, fullName } of seedMembers) {
    await writeFile(join(root, "members", `${fullName.normalize("NFD")}_test.jpg`), photo);
    if (awards.includes(id)) {
      const label = id === "tran-trieu-duy" ? "Summer 2026_Knight" : "Spring 2026_Excellent Student";
      await writeFile(join(root, awardDir, `${fullName}_test_${label}.png`), poster);
      await writeFile(join(root, awardDir, `${fullName}_test_Fall 2025_Knight.png`), photo);
    }
  }
  return root;
}

it("tạo đủ WebP và ảnh nhỏ theo phiên bản, bỏ metadata và cắt bỏ vùng riêng trước khi mã hóa", async () => {
  const root = await sampleAlbum();
  const images = await prepareImages(root);
  const portraits = seedMembers.map(({ id }) => `portrait-${id}`);
  expect(images.map(({ id }) => id).sort()).toEqual([
    "team", "solder", "track", "model", "lab", "loader", "knight", "prize", "group",
    "competition", "hands", "mentor", "graduation", "ceremony", "teamOk", "founders", ...portraits, ...awards,
  ].sort());

  for (const { id, body, thumb, key, thumbKey } of images) {
    expect(key).toMatch(new RegExp(`^club/${id}/[a-f0-9]{12,}\\.webp$`));
    expect(thumbKey).toBe(key.replace(".webp", "-thumb.webp"));
    for (const data of [body, thumb]) {
      const { width, height, format, exif, icc, xmp } = await sharp(data).metadata();
      expect(format).toBe("webp");
      expect([exif, icc, xmp]).toEqual([undefined, undefined, undefined]);
      expect(width).toBeLessThanOrEqual(data === thumb ? 360 : portraits.includes(id) ? 650 : 1600);
      if (awards.includes(id) || id === "portrait-nguyen-phuoc-nghia") {
        expect(width / height).toBeCloseTo(awards.includes(id) ? 0.88 : 1.53, 1);
        const { channels } = await sharp(data).stats();
        expect(channels[0].max).toBeLessThan(10);
        expect(channels[1].min).toBeGreaterThan(245);
      }
    }
  }

  await writeFile(join(root, activityDir, "08-Hoat-dong-CLB-BTEC.jpg"), await sharp({
    create: { width: 1800, height: 900, channels: 3, background: "blue" },
  }).jpeg().toBuffer());
  const changed = await prepareImages(root);
  expect(changed.filter((item, i) => item.key !== images[i].key).map(({ id }) => id)).toEqual(["team"]);
  expect((await sharp(changed.find(item => item.id === "team")!.body).metadata()).width).toBeLessThanOrEqual(1600);
});

it("từ chối nguồn trùng tên, không để lộ tên tệp riêng trong lỗi", async () => {
  const root = await sampleAlbum();
  await writeFile(join(root, "members", `${seedMembers[0].fullName}_private.jpg`), "");
  await expect(prepareImages(root)).rejects.toThrow(/^Cần đúng một ảnh nguồn cho tran-van-nhuom$/);
});

it("không cắt nhầm phần chứa mã sinh viên khi tệp vinh danh bị xoay bởi EXIF", async () => {
  const root = await sampleAlbum();
  const poster = await sharp({
    create: { width: 1920, height: 1080, channels: 3, background: "red" },
  }).withMetadata({ orientation: 3 }).png().toBuffer();
  await writeFile(join(root, awardDir, "Lương Minh Khang_test_Spring 2026_Excellent Student.png"), poster);
  await expect(prepareImages(root).then(images => images.length)).rejects.toThrow(/vùng cắt.*luong-minh-khang/);
});

it("ghi từng cặp ảnh bằng khóa ổn định và cache riêng, dừng khi Storage báo lỗi", async () => {
  const send = vi.fn(async (command: PutObjectCommand) => command.input);
  const client = { send } as unknown as S3Client;
  const images = [{
    id: "team", key: "club/team/abcdef123456.webp", body: Buffer.from("main"),
    thumbKey: "club/team/abcdef123456-thumb.webp", thumb: Buffer.from("small"),
  }];
  await uploadImages(client, "private", images);
  expect(send).toHaveBeenCalledTimes(2);
  for (const [command] of send.mock.calls) {
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input).toMatchObject({
      Bucket: "private", ContentType: "image/webp", CacheControl: expect.stringMatching(/^private\b/),
    });
    expect(command.input.ACL).toBeUndefined();
  }
  expect(send.mock.calls.map(([{ input }]) => [input.Key, input.Body])).toEqual([
    [images[0].key, images[0].body], [images[0].thumbKey, images[0].thumb],
  ]);
  send.mockRejectedValueOnce(new Error("storage offline"));
  await expect(uploadImages(client, "private", images)).rejects.toThrow("storage offline");
  expect(send).toHaveBeenCalledTimes(3);
});
