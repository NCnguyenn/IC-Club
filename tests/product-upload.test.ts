import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { afterEach, expect, it, vi } from "vitest";
import { prepareProductImage, uploadProductImage } from "../server/storage/product-upload";

function photo(width = 1600, height = 800) {
  return sharp({ create: { width, height, channels: 3, background: "green" } });
}

function file(bytes: Buffer, type: string) {
  return new File([new Uint8Array(bytes)], "private.jpg", { type });
}

it.each(["jpeg", "png", "webp"] as const)("nén ảnh %s thành hai bản WebP, bỏ siêu dữ liệu", async format => {
  const bytes = await photo().withMetadata().toFormat(format).toBuffer();
  const result = await prepareProductImage(file(bytes, "image/" + format));
  expect(result).toBeTruthy();
  for (const [data, width] of [[result!.full, 1280], [result!.thumb, 400]] as const) {
    const info = await sharp(data).metadata();
    expect(info).toMatchObject({ format: "webp", width, height: width / 2 });
    expect(info.exif).toBeUndefined();
  }
});

it("chấp nhận đúng 2 MiB, xoay theo EXIF, không phóng to ảnh nhỏ", async () => {
  const bytes = await photo(48, 24).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const limit = Buffer.alloc(2 * 1024 * 1024);
  bytes.copy(limit);
  const result = await prepareProductImage(file(limit, "image/jpeg"));
  expect(result).toBeTruthy();
  expect(await sharp(result!.thumb).metadata()).toMatchObject({ width: 24, height: 48 });
  const oversized = file(Buffer.concat([limit, Buffer.alloc(1)]), "image/jpeg");
  const read = vi.spyOn(oversized, "arrayBuffer");
  expect(await prepareProductImage(oversized)).toBeNull();
  expect(read).not.toHaveBeenCalled();
});

it("từ chối MIME sai, dạng tệp giả, ảnh hỏng, trống hoặc quá lớn khi giải nén", async () => {
  const jpg = await photo().jpeg().toBuffer();
  for (const input of [
    file(jpg, "image/png"), file(jpg, "text/plain"), file(await photo().gif().toBuffer(), "image/webp"),
    file(jpg.subarray(0, jpg.length / 2), "image/jpeg"), file(Buffer.alloc(0), "image/png"),
    file(await photo(1, 8193).png().toBuffer(), "image/png"),
    file(await photo(5001, 5000).png().toBuffer(), "image/png"),
  ]) expect(await prepareProductImage(input)).toBeNull();
});

const config = {
  endpoint: "https://test.storage.ap-southeast-1.aws.neon.tech", region: "ap-southeast-1",
  bucket: "products", accessKeyId: "test", secretAccessKey: "private",
};
const reader = { ...config, accessKeyId: "read-only", secretAccessKey: "reader" };
const image = { full: Buffer.from("full"), thumb: Buffer.from("thumb") };

function storage() {
  vi.stubEnv("PRODUCT_STORAGE_WRITE", JSON.stringify(config));
  vi.stubEnv("CLUB_STORAGE", JSON.stringify(reader));
  const send = vi.fn().mockResolvedValue({});
  vi.spyOn(S3Client.prototype, "send").mockImplementation(send);
  return send;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("ghi riêng từng phiên bản, chỉ dọn cặp chưa dùng đúng một lần", async () => {
  const send = storage();
  const old = await uploadProductImage("robot-1", image);
  const next = await uploadProductImage("robot-1", image);
  expect(next).toBeTruthy();
  expect(next.objectKey).toMatch(/^products\/robot-1\/[a-zA-Z0-9_-]+\.webp$/);
  expect(next.thumbKey).toBe(next.objectKey.replace(".webp", "-thumb.webp"));
  expect(next.objectKey).not.toBe(old.objectKey);
  expect(send).toHaveBeenCalledTimes(4);
  for (const [command] of send.mock.calls) {
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input).toMatchObject({
      Bucket: "products", ContentType: "image/webp", CacheControl: "private, max-age=300", IfNoneMatch: "*",
    });
  }
  expect(send.mock.calls[2][0].input).toMatchObject({ Key: next.objectKey, Body: image.full });
  expect(send.mock.calls[3][0].input).toMatchObject({ Key: next.thumbKey, Body: image.thumb });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  send.mockRejectedValue(new Error("private"));
  await Promise.all([next.discard(), next.discard()]);
  await next.discard();
  expect(send.mock.calls.slice(4).map(([command]) => {
    expect(command).toBeInstanceOf(DeleteObjectCommand);
    return command.input.Key;
  })).toEqual([next.objectKey, next.thumbKey]);
  expect(warn.mock.calls).toEqual([["Không dọn được hết ảnh sản phẩm chưa dùng."]]);
});

it("khi trùng khóa chỉ dọn tệp đã tạo, không xóa ảnh có sẵn", async () => {
  const send = storage();
  const conflict = { $metadata: { httpStatusCode: 412 }, message: "private" };
  send.mockRejectedValueOnce(conflict);
  await expect(uploadProductImage("uno", image)).rejects.toThrow(/ảnh/);
  expect(send).toHaveBeenCalledTimes(1);
  send.mockClear().mockResolvedValueOnce({}).mockRejectedValueOnce(conflict);
  await expect(uploadProductImage("uno", image)).rejects.toThrow(/ảnh/);
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[2][0]).toBeInstanceOf(DeleteObjectCommand);
  expect(send.mock.calls[2][0].input.Key).toBe(send.mock.calls[0][0].input.Key);
});

it("chặn mã sai, thiếu hoặc hỏng cấu hình ghi, không dùng quyền khác hay lộ khóa", async () => {
  const send = storage();
  await expect(uploadProductImage("../club", image)).rejects.toThrow(/ảnh/);
  vi.stubEnv("CLUB_STORAGE_WRITE", JSON.stringify(config));
  for (const value of [undefined, "private"]) {
    vi.stubEnv("PRODUCT_STORAGE_WRITE", value);
    await expect(uploadProductImage("uno", image)).rejects.toThrow(/^Không thể lưu ảnh sản phẩm\.$/);
  }
  expect(send).not.toHaveBeenCalled();
});

it("chỉ ghi khi cùng kho với quyền đọc và dùng khóa truy cập riêng", async () => {
  const send = storage();
  for (const source of [
    undefined, { ...reader, bucket: "other" }, { ...reader, accessKeyId: config.accessKeyId },
    { ...reader, endpoint: "https://other.storage.ap-southeast-1.aws.neon.tech" },
  ]) {
    vi.stubEnv("CLUB_STORAGE", JSON.stringify(source));
    await expect(uploadProductImage("uno", image)).rejects.toThrow(/^Không thể lưu ảnh sản phẩm\.$/);
  }
  expect(send).not.toHaveBeenCalled();
});
