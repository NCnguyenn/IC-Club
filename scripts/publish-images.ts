import { writeFile } from "node:fs/promises";
import { parseStorage, storageConfig } from "../server/storage/images";
import { prepareImages, prepareProductImages, uploadImages } from "./seed-images";

async function publish() {
  if (process.env.APP_ENV !== "preview" || process.env.CONTEXT === "production"
    || !process.env.CLUB_STORAGE_WRITE || !process.env.CLUB_STORAGE) {
    throw new Error();
  }
  const target = parseStorage(process.env.CLUB_STORAGE_WRITE);
  const reader = parseStorage(process.env.CLUB_STORAGE);
  if (target.endpoint !== reader.endpoint || target.bucket !== reader.bucket ||
    target.accessKeyId === reader.accessKeyId) throw new Error();
  const { client, bucket } = storageConfig(process.env.CLUB_STORAGE_WRITE);
  try {
    if (process.argv.includes("--products")) {
      const products = await prepareProductImages();
      await uploadImages(client, bucket, products, true);
      console.log("Đã nạp " + products.length + " ảnh sản phẩm và bản thu nhỏ lên Preview.");
      return;
    }
    const images = await prepareImages();
    await uploadImages(client, bucket, images);
    const versions = Object.fromEntries(images.map(({ id, key }) => [id, key.split("/")[2].split(".")[0]]));
    await writeFile(new URL("../server/storage/versions.ts", import.meta.url),
      "// Sinh bởi npm run images:seed sau khi tải đủ ảnh.\nexport const versions = " +
      JSON.stringify(versions, null, 2) + ";\n");
    console.log("Đã tải " + images.length + " ảnh và các bản thu nhỏ lên Preview.");
  } finally {
    client.destroy();
  }
}

publish().catch(() => {
  console.error("Chưa nạp xong ảnh. Kiểm tra Preview, quyền ghi và tệp nguồn.");
  process.exitCode = 1;
});
