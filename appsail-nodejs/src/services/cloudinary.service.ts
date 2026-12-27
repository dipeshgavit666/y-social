import cloudinarySdk from "cloudinary";
import type { Express } from "express";

const cloudinary = cloudinarySdk.v2;

if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export class ImageModerationError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "ImageModerationError";
  }
}

function moderationStatus(result: { moderation?: unknown; moderation_status?: unknown }): string | undefined {
  if (Array.isArray(result.moderation)) {
    const check = result.moderation.find((entry: unknown) =>
      typeof entry === "object" && entry !== null && "kind" in entry && entry.kind === "aws_rek",
    );
    if (check && typeof check.status === "string") return check.status;
  }
  return typeof result.moderation_status === "string" ? result.moderation_status : undefined;
}

export async function uploadImage(file: Express.Multer.File, folder: string) {
  let uploaded: { public_id: string; secure_url: string; moderation?: unknown; moderation_status?: unknown };
  try {
    uploaded = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: `ysocial/${folder}`,
          resource_type: "image",
          moderation: "aws_rek",
          timeout: 8000,
          // Deny public delivery while moderation is pending, even if the URL is known.
          access_control: [{ access_type: "token" }],
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error("Cloudinary returned no upload result"));
          resolve(result);
        },
      ).end(file.buffer);
    });
  } catch (error) {
    console.error("Image moderation upload failed:", error instanceof Error ? error.message : "Cloudinary error");
    throw new ImageModerationError("Image moderation is unavailable. Please try again later.", 503);
  }

  try {
    let status = moderationStatus(uploaded);
    // Some accounts receive a pending upload response. Wait briefly for the verdict.
    for (let attempt = 0; status !== "approved" && status !== "rejected" && attempt < 4; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const response = await cloudinary.api.resources_by_ids([uploaded.public_id], { resource_type: "image", moderations: true, timeout: 1500 });
      const resource = response.resources?.find((item: { public_id?: string }) => item.public_id === uploaded.public_id);
      status = resource ? moderationStatus(resource) : undefined;
    }
    if (status === "rejected") throw new ImageModerationError("This image could not be uploaded because it was flagged by image moderation.", 422);
    if (status !== "approved") throw new ImageModerationError("Image moderation is taking too long. Please try again.", 503);

    // An anonymous access rule opens delivery only after an approval.
    await cloudinary.api.update(uploaded.public_id, {
      resource_type: "image",
      access_control: [{ access_type: "token" }, { access_type: "anonymous" }],
    });
    return { url: uploaded.secure_url, publicId: uploaded.public_id };
  } catch (error) {
    await deleteImage(uploaded.public_id).catch(() => console.error("Could not remove a restricted image after moderation."));
    if (error instanceof ImageModerationError) throw error;
    console.error("Image moderation check failed:", error instanceof Error ? error.message : "Cloudinary error");
    throw new ImageModerationError("Image moderation is unavailable. Please try again later.", 503);
  }
}

export async function deleteImage(publicId: string) {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}
