import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { parseStorage, storageConfig } from "./images";

type ProductImage = { full: Buffer; thumb: Buffer };

export async function prepareProductImage(file: File): Promise<ProductImage | null> {
  if (!file.size || file.size > 2 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return null;
  }
  try {
    const image = sharp(await file.arrayBuffer(), { limitInputPixels: 25_000_000, failOn: "warning" }).autoOrient();
    const { format, width, height } = await image.metadata();
    if (file.type !== "image/" + format || Math.max(width, height) > 8192) return null;
    const webp = (size: number) => image.clone()
      .resize(size, size, { fit: "inside", withoutEnlargement: true }).webp({ quality: 87 }).toBuffer();
    return { full: await webp(1280), thumb: await webp(400) };
  } catch {
    return null;
  }
}

export async function uploadProductImage(id: string, image: ProductImage) {
  const config = process.env.PRODUCT_STORAGE_WRITE;
  const failure = new Error("Không thể lưu ảnh sản phẩm.");
  if (!config || !/^[a-z0-9][a-z0-9-]{0,99}$/.test(id)) throw failure;
  const prefix = `products/${id}/${randomUUID()}`;
  const objectKey = prefix + ".webp";
  const thumbKey = prefix + "-thumb.webp";
  const written: string[] = [];
  const discard = async () => {
    if (!written.length) return;
    const { client, bucket } = storageConfig(config);
    try {
      const results = await Promise.allSettled(written.splice(0).map(async Key =>
        client.send(new DeleteObjectCommand({ Bucket: bucket, Key }))));
      if (results.some(result => result.status === "rejected")) {
        console.warn("Không dọn được hết ảnh sản phẩm chưa dùng.");
      }
    } finally {
      client.destroy();
    }
  };

  let storage;
  try {
    const reader = parseStorage(process.env.CLUB_STORAGE ?? "");
    const writer = parseStorage(config);
    if (writer.endpoint !== reader.endpoint || writer.bucket !== reader.bucket
      || writer.accessKeyId === reader.accessKeyId) throw failure;
    storage = storageConfig(config);
    const { client, bucket } = storage;
    for (const [Key, Body] of [[objectKey, image.full], [thumbKey, image.thumb]] as const) {
      await client.send(new PutObjectCommand({
        Bucket: bucket, Key, Body, ContentType: "image/webp", CacheControl: "private, max-age=300", IfNoneMatch: "*",
      }));
      // Khi trùng khóa, chỉ dọn những tệp đã ghi thành công trong lần này.
      written.push(Key);
    }
    return { objectKey, thumbKey, discard };
  } catch {
    await discard();
    throw failure;
  } finally {
    storage?.client.destroy();
  }
}
