import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

export async function uploadImage(
  fileBuffer: Buffer,
  folder = "university/students"
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [
            { width: 400, height: 400, crop: "fill", gravity: "face" },
            { quality: "auto", fetch_format: "auto" },
          ],
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Upload failed"));
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        }
      )
      .end(fileBuffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

/** Upload PDF or image (for business licenses). Returns url and publicId. */
export async function uploadFile(
  fileBuffer: Buffer,
  folder = "members/licenses",
  mimeType?: string
): Promise<{ url: string; publicId: string }> {
  const isPdf = mimeType === "application/pdf";

  if (isPdf) {
    // Raw upload (PDF) - use upload with data URI since upload_stream may not support raw
    const dataUri = `data:application/pdf;base64,${fileBuffer.toString("base64")}`;
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload(
        dataUri,
        { folder, resource_type: "raw" },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Upload failed"));
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        }
      );
    });
  }

  // Image upload
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Upload failed"));
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        }
      )
      .end(fileBuffer);
  });
}

export async function deleteFile(publicId: string, resourceType: "image" | "raw" = "image"): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

export default cloudinary;
