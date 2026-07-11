const cloudinary = require('../config/cloudinary');

/**
 * Uploads a file buffer to Cloudinary using stream uploads
 * @param {Buffer} fileBuffer - The file buffer from multer memory storage
 * @param {string} folder - Destination folder on Cloudinary
 * @param {string} mimetype - Mimetype of the file to determine resource_type
 * @returns {Promise<object>} Cloudinary upload response object
 */
const uploadToCloudinary = (fileBuffer, folder = 'chatsphere', mimetype = '') => {
  return new Promise((resolve, reject) => {
    let resourceType = 'auto'; // Default auto resource mapping

    // Explicitly set resource types for streams if needed
    if (mimetype.startsWith('video/') || mimetype.startsWith('audio/')) {
      resourceType = 'video';
    } else if (mimetype === 'application/pdf') {
      resourceType = 'raw';
    } else if (mimetype.startsWith('image/')) {
      resourceType = 'image';
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    // Pipe the buffer to Cloudinary upload stream
    uploadStream.end(fileBuffer);
  });
};

module.exports = {
  uploadToCloudinary
};
