// server/services/s3PreSign.js
const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const s3 = require("../config/s3");
require("dotenv").config();

const getPresignedUrl = async (fileKey, expiresIn = 3600) => {
  if (!fileKey) throw new Error("Missing fileKey");
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileKey,
  });
  const url = await getSignedUrl(s3, command, { expiresIn });
  return url;
};

module.exports = { getPresignedUrl };
