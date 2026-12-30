"use server";

import { requireAdmin } from "@/app/lib/session";
import { db } from "@/prisma/db";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export async function addSlider(
  prevState: { error?: string; message?: string },

  formData: FormData,
): Promise<{ error?: string; message?: string }> {
  await requireAdmin(); // just to check ki ye req admin se jari hai

  // we get name attribute and humne usi mai apne func apply kr diye so that we dont hve to write multiple times
  // example-   const title = formData.get("title")?.toString();
  const field = (name: string) => String(formData.get(name) ?? "").trim();
  const title = field("title");
  const description = field("description");
  const image = formData.get("image") as File; // input type file
  const cta = field("cta"); // call to action
  const order = field("order");
  const isActive = field("isActive");
  const endDate = field("endDate");
  const ctaRegex = /^(https?:\/\/|\/)[^\s]*$/;

  if (!title || !description || !order || !cta || !isActive || !endDate) {
    return { error: "Please fill in every product details" };
  }

  const parsedDate = new Date(endDate);


  // regular expression to check if cta is link or not
  if (!ctaRegex.test(cta)) {
    return { error: "This is not a valid link" };
  }

  if (!image || image.size === 0) {
    return { error: "Image is required" };
  }

  //Convert the image to a buffer
  const arrayBuffer = await image.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  // bufferring is like if we gave all data at once the process will stuck so that we give it small small task to work properly

  // Create a unique filename to avoid overwriting existing files
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  const fileExtension = path.extname(image.name); // we remove extension
  const filename = `${image.name.replace(fileExtension, "")}-${uniqueSuffix}${fileExtension}`;
  // we add unique suffix to the filename

  // Define the loacal paths
  //The physical folder path on your server machine
  const uploadDir = path.join(process.cwd(), "public", "uploads"); // we create a folder in public folder to store the images
  const filePath = path.join(uploadDir, filename);

  // The relative public URL path you will save to the database
  const dbRelativeUrl = `/uploads/${filename}`; // we create a relative path to store in db

  // Ensure the directory exists, then write teh file
  await mkdir(uploadDir, { recursive: true });
  await writeFile(filePath, buffer); //we write the file to the upload directory


  //use trans for update and create
  //update to false if new order of same orderno is added again 

  // Save the relative path string to your database
  await db.orm.public.SliderItem.create({
    title,
    description,
    imageUrl: dbRelativeUrl,
    cta,
    isActive: isActive === "true",
    endDate: parsedDate.toISOString(),
    order: Number(order), //str value ayegi so we'have to convert it
  });

  return { message: "Slider added successfully" };
}
