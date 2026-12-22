import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { versions } from "./versions";

export function parseStorage(value: string) {
  const { endpoint, region, bucket, accessKeyId, secretAccessKey } = JSON.parse(value);
  if (!/^https:\/\/[a-z0-9-]+\.storage\.(?:c-\d+\.)?ap-southeast-1\.aws\.neon\.tech\/?$/.test(endpoint)
    || region !== "ap-southeast-1" || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)
    || typeof bucket !== "string" || typeof accessKeyId !== "string" || typeof secretAccessKey !== "string"
    || !accessKeyId || !secretAccessKey) throw new Error("Cấu hình ảnh không hợp lệ.");
  return { endpoint, region, bucket, accessKeyId, secretAccessKey };
}

export function storageConfig(value: string) {
  const { endpoint, region, bucket, accessKeyId, secretAccessKey } = parseStorage(value);
  const client = new S3Client({
    endpoint, region, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  return { client, bucket };
}

export async function signImages(visible: Set<string>): Promise<Record<string, string>> {
  if (!process.env.CLUB_STORAGE) return {};
  const { client, bucket } = storageConfig(process.env.CLUB_STORAGE);
  try {
    const urls: Record<string, string> = {};
    await Promise.all(Object.entries(versions).map(async ([id, version]) => {
      const portrait = id.startsWith("portrait-");
      // Ảnh vinh danh dùng cùng mã hồ sơ, kể cả khi sau này mã không có dấu gạch nối.
      const person = id.replace(/^portrait-/, "");
      if ((portrait || Object.hasOwn(versions, "portrait-" + id)) && !visible.has(person)) return;
      const suffix = portrait ? "-thumb.webp" : ".webp";
      const command = new GetObjectCommand({ Bucket: bucket, Key: "club/" + id + "/" + version + suffix });
      urls[id] = await getSignedUrl(client, command, { expiresIn: 900 });
    }));
    return urls;
  } finally {
    client.destroy();
  }
}

export async function signProductImages(rows: { id: string; key: string | null }[]) {
  const images = new Map<string, string>();
  if (!process.env.CLUB_STORAGE || !rows.length) return images;
  const { client, bucket } = storageConfig(process.env.CLUB_STORAGE);
  // Giữ URL ổn định trong 5 phút khi polling. Chữ ký vẫn còn ít nhất 10 phút.
  const signingDate = new Date(Math.floor(Date.now() / 300000) * 300000);
  try {
    await Promise.all(rows.map(async ({ id, key }) => {
      if (!key || !/^products\/[a-z0-9-]+\/[a-zA-Z0-9_-]+\.webp$/.test(key)
        || !key.startsWith("products/" + id + "/")) return;
      const command = new GetObjectCommand({ Bucket: bucket, Key: key });
      images.set(id, await getSignedUrl(client, command, { expiresIn: 900, signingDate }));
    }));
    return images;
  } finally {
    client.destroy();
  }
}
