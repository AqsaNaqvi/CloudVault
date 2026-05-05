const express = require('express')
const router = express.Router();
const {uploadFile, upload, getUserFile, deleteFile,getAllFilesAdmin, getSharedFiles} = require('../controllers/fileController')
const verifyToken = require('../middlewares/authMiddleware')

router.post('/upload', verifyToken, upload, uploadFile)
router.get('/my-files', verifyToken, getUserFile);
router.delete('/delete/:id', verifyToken, deleteFile);
router.get('/admin/all-files', verifyToken, getAllFilesAdmin);
router.get('/shared-gallery', verifyToken, getSharedFiles);

module.exports = router;