const multer = require("multer")
const supabase = require("../config/supabase")
const {PrismaClient} = require("@prisma/client")

const prisma = new PrismaClient();

const storage = multer.memoryStorage();
const upload = multer({storage: storage}).single('file')

const uploadFile = async (req , res) => {
  try{
      if(!req.file){
              return res.status(400).json({massage: "No File Uploaded"});
          }

    const file = req.file;
    const fileName = `${Date.now()} -${file.originalname}`

    const {data, error} = await supabase.storage
    .from('media-vault')
    .upload(fileName, file.buffer,{
      contentType: file.mimetype,
      upsert: false,

    });

    if(error) throw error

    const {data: publicUrlData} = supabase.storage
    .from('media-vault')
    .getPublicUrl(fileName)

    const publicUrl = publicUrlData.publicUrl;


    const newFile = await prisma.file.create(
      {
        data:{
          fileName: fileName,
          fileUrl: publicUrl,
          fileType: file.mimetype,
          fileSize: file.size,
          userId: req.user.id
              }
      
      });

      res.status(201).json({
        massage: "File uploaded successfully!",
        file: newFile,
      })

    
  
  } catch (error) {
    console.log("FULL ERROR:", error); // Ye line VS Code ke terminal mein error dikhayegi
    res.status(500).json({ message: "Upload failed", error: error.message });
}
}

// User ki saari files hasil karne ka function

const getUserFile = async (req, res) =>{
  try{
    const userId = req.user.id;
    const files = await prisma.file.findMany({
      where: {
        userId : userId
      },
      orderBy: {
        createdAt : "desc"
      }
    })

    res.status(200).json(files)



  }catch(error){
    res.status(500).json({ message: "Failed to fetch files", error: error.message });
  }
}

const deleteFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role; // Token se role nikalna

        // 1. File dhoondein
        const file = await prisma.file.findUnique({
            where: { id: id }
        });

        if (!file) {
            return res.status(404).json({ message: "File not found" });
        }

        // 2. UPDATED SECURITY CHECK:
        // Agar user owner NAHI hai AUR user admin bhi NAHI hai, tabhi roko
        if (file.userId !== userId && userRole !== 'ADMIN') {
            return res.status(403).json({ message: "You are not authorized to delete this file" });
        }

        // 3. Supabase se delete karein
        const { error: storageError } = await supabase.storage
            .from('media-vault')
            .remove([file.fileName]);

        if (storageError) throw storageError;

        // 4. Database se delete karein
        await prisma.file.delete({
            where: { id: id }
        });

        res.status(200).json({ message: "File deleted successfully (Admin Action)" });

    } catch (error) {
        res.status(500).json({ message: "Delete failed", error: error.message });
    }
};

const getAllFilesAdmin = async (req, res) => {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Admins only!" });
        }

        // Pehle simple fetch check karte hain bina 'include' ke
        const allFiles = await prisma.file.findMany({
            include: {
                user: true // Agar ye crash kare to is line ko hata kar check karein
            }
        });

        res.status(200).json(allFiles);
    } catch (error) {
        // Ye line bohat zaroori hai error dekhne ke liye
        console.log("Detailed Admin Error:", error); 
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// Community/Shared Gallery ke liye saari files hasil karna
const getSharedFiles = async (req, res) => {
    try {
        const files = await prisma.file.findMany({
            include: {
                user: {
                    select: { name: true, email: true } // Upload karne wale ka naam aur email
                }
            },
            orderBy: {
                createdAt: 'desc' // Latest files pehle
            }
        });

        res.status(200).json(files);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch shared gallery", error: error.message });
    }
};

// Export mein add karein:
module.exports = { uploadFile, upload, getUserFile, deleteFile, getAllFilesAdmin, getSharedFiles};
