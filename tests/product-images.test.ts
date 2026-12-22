import sharp from "sharp";
import type { S3Client } from "@aws-sdk/client-s3";
import { expect, it, vi } from "vitest";
import { prepareProductImages, uploadImages } from "../scripts/seed-images";
import { seedProductImages } from "../scripts/fixtures/club";

it("tạo đủ ảnh sản phẩm và bản thu nhỏ WebP theo khóa phiên bản từ Phase 2", async () => {
  const images = await prepareProductImages();
  expect(images).toHaveLength(10);
  for (const entry of seedProductImages) {
    const image = images.find(row => row.id === entry.productId)!;
    expect(image.key).toBe(entry.objectKey);
    expect(image.thumbKey).toBe(entry.thumbKey);
    for (const [data, max] of [[image.body, 1280], [image.thumb, 400]] as const) {
      const info = await sharp(data).metadata();
      expect(info.format).toBe("webp");
      expect(info.width).toBeLessThanOrEqual(max);
      expect(info.exif).toBeUndefined();
    }
  }
  expect(new Set(images.slice(-4).map(i => i.body.toString("base64"))).size).toBe(4);
});

it("nạp lại bản nhỏ còn thiếu, không ghi đè khóa v1 và không bỏ qua lỗi quyền", async () => {
  const image = {
    id: "p", key: "products/p/v1.webp", thumbKey: "products/p/v1-thumb.webp",
    body: Buffer.from("large"), thumb: Buffer.from("small"),
  };
  const send = vi.fn().mockRejectedValueOnce({ $metadata: { httpStatusCode: 412 } }).mockResolvedValueOnce({});
  const client = { send } as unknown as S3Client;
  await uploadImages(client, "bucket", [image], true);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1][0].input).toMatchObject({ Key: image.thumbKey, IfNoneMatch: "*" });
  send.mockRejectedValueOnce({ $metadata: { httpStatusCode: 403 } });
  await expect(uploadImages(client, "bucket", [image], true)).rejects.toBeDefined();
});
