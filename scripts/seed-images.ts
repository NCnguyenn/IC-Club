import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import sharp, { type Region } from "sharp";
import { clubImageManifest, seedMembers, seedProductImages } from "./fixtures/club";

const activities = {
  team: "08", solder: "04", track: "18", model: "10", lab: "11", loader: "12",
  knight: "09", prize: "07", group: "20", competition: "03", hands: "02",
  mentor: "05", graduation: "19", ceremony: "06", teamOk: "01", founders: "21",
};
const awardSuffixes = {
  "luong-minh-khang": "_Spring 2026_Excellent Student.png",
  "nguyen-phuoc-nghia": "_Spring 2026_Excellent Student.png",
  "tran-trieu-duy": "_Summer 2026_Knight.png",
};
// Chỉ lấy chân dung bên trái, loại mã sinh viên trước khi tạo cả hai kích thước.
const awardCrop = { left: 0.123, top: 0.2, width: 0.212, height: 0.428 };
const deputyCrop = { left: 0.0945, top: 0.2195, width: 0.269, height: 0.313 };

type Member = typeof seedMembers[number];
type Source = { id: string; path: string; maxWidth: number; crop?: Region };

function uniqueFile(files: string[], member: Member, suffix = "") {
  const matches = files.filter(file => {
    const name = file.normalize("NFC");
    return name.startsWith(`${member.fullName}_`) && name.endsWith(suffix) && /\.(jpe?g|png)$/i.test(name);
  });
  if (matches.length !== 1) throw new Error(`Cần đúng một ảnh nguồn cho ${member.id}`);
  return matches[0];
}

async function encode({ id, path, maxWidth, crop }: Source) {
  // Lỗi hệ thống tệp có thể kèm tên gốc chứa mã sinh viên.
  const bytes = await readFile(path).catch(() => {
    throw new Error(`Không đọc được ảnh nguồn cho ${id}`);
  });
  const image = sharp(bytes).autoOrient();
  if (crop) {
    const { width, height, format, orientation = 1 } = await image.metadata();
    if (format !== "png" || orientation !== 1 || Math.abs(width / height - 16 / 9) > 0.01) {
      throw new Error(`Cần kiểm tra lại vùng cắt ảnh vinh danh cho ${id}`);
    }
    image.extract({
      left: Math.round(width * crop.left),
      top: Math.round(height * crop.top),
      width: Math.round(width * crop.width),
      height: Math.round(height * crop.height),
    });
  }
  const webp = (width: number) =>
    image.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 87 }).toBuffer();
  const body = await webp(maxWidth);
  const thumb = await webp(360);
  const version = createHash("sha256").update(body).update(thumb).digest("hex").slice(0, 16);
  const prefix = `club/${id}/${version}`;
  return { id, key: `${prefix}.webp`, body, thumbKey: `${prefix}-thumb.webp`, thumb };
}

export async function prepareImages(assetsDir = join(import.meta.dirname, "../assets")) {
  const portraits = join(assetsDir, "members");
  const awards = join(assetsDir, "Anh-vinh-danh-BTEC-da-sua-ten");
  const portraitFiles = await readdir(portraits);
  const awardFiles = await readdir(awards);
  const sources: Source[] = Object.entries(activities).map(([id, n]) => ({
    id,
    path: join(assetsDir, "Anh-hoat-dong-CLB-Vi-mach-BTEC", `${n}-Hoat-dong-CLB-BTEC.jpg`),
    maxWidth: 1500,
  }));
  for (const member of seedMembers) {
    const id = member.id;
    const portrait = { id: `portrait-${id}`, maxWidth: 650 };
    if (member.groupCode === "LEADERSHIP") {
      const path = join(awards, uniqueFile(awardFiles, member, awardSuffixes[member.id]));
      sources.push({ id, path, maxWidth: 650, crop: awardCrop });
      if (id === "nguyen-phuoc-nghia") {
        sources.push({ ...portrait, path, crop: deputyCrop });
        continue;
      }
    }
    sources.push({ ...portrait, path: join(portraits, uniqueFile(portraitFiles, member)) });
  }
  const images = [];
  for (const source of sources) images.push(await encode(source));
  return images;
}

export async function prepareProductImages(root = join(import.meta.dirname, "..")) {
  const images = [];
  for (const row of seedProductImages) {
    const source = clubImageManifest.find(item => item.kind === "product" && item.refId === row.productId);
    if (!source?.sourcePath || source.objectKey !== row.objectKey || source.thumbKey !== row.thumbKey) {
      throw new Error("Ảnh không khớp dữ liệu mẫu.");
    }
    const image = sharp(join(root, source.sourcePath));
    if (source.cropQuadrant) {
      const { width, height } = await image.metadata();
      const w = Math.floor(width / 2);
      const h = Math.floor(height / 2);
      image.extract({
        left: source.cropQuadrant.endsWith("right") ? width - w : 0,
        top: source.cropQuadrant.startsWith("bottom") ? height - h : 0,
        width: w, height: h,
      });
    }
    const webp = (size: number) => image.clone()
      .resize(size, size, { fit: "inside", withoutEnlargement: true }).webp({ quality: 87 }).toBuffer();
    images.push({
      id: row.productId, key: row.objectKey, thumbKey: row.thumbKey,
      body: await webp(1280), thumb: await webp(400),
    });
  }
  return images;
}

export async function uploadImages(
  client: S3Client,
  bucket: string,
  images: Awaited<ReturnType<typeof prepareImages>>,
  createOnly = false,
) {
  for (const { key, body, thumbKey, thumb } of images) {
    for (const [Key, Body] of [[key, body], [thumbKey, thumb]] as const) {
      try {
        await client.send(new PutObjectCommand({
          Bucket: bucket, Key, Body, ContentType: "image/webp", CacheControl: "private, max-age=300",
          ...(createOnly ? { IfNoneMatch: "*" } : {}),
        }));
      } catch (error) {
        // Chạy lại sau khi gián đoạn chỉ bổ sung các khóa còn thiếu.
        const status = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
        if (!createOnly || status !== 412) throw error;
      }
    }
  }
}
