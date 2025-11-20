// server/utils/s3upload.js
const { PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");
require("dotenv").config();

exports.uploadToS3 = async ({ buffer, filename, mimetype }) => {
  const key = `students/${Date.now()}_${filename.replace(/\s+/g, "_")}`;

  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: mimetype,
  };

  await s3.send(new PutObjectCommand(params));

  return {
    Location: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
    Key: key,
  };
};

exports.deleteFromS3 = async (fileKey) => {
  if (!fileKey) return;
  await s3.send(
    new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileKey,
    })
  );
};
