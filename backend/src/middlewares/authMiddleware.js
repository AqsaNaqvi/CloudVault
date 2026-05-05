const jwt = require("jsonwebtoken")

const verifyToken = (req, res, next) => {
   const authHeader = req.headers['authorization'];
   const token = authHeader && authHeader.split(' ')[1];

   if(!token){
    return res.status(400).json({massage: "No token provided."})
   }

   try{
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;

    next();
   }catch(error){
    res.status(403).json({massage: "Invalid or expire token"})
   }
}

module.exports = verifyToken