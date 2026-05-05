const jwt = require('jsonwebtoken')
const  {PrismaClient} = require('@prisma/client')
const bcrypt = require('bcryptjs')
const prisma = new PrismaClient()


//rigister 
const register = async (req, res) => {
try{
  const {name, email, password, role} = req.body;
  //if any field ampty
  if(!name || !email || !password){
    return res.status(400).json({message: "Please fill all field's"})
  }


  const userExist = await prisma.user.findUnique({
    where: {email: email}

  });

  if(userExist){
    return res.status(400).json({massage: "User already exists with this email"})
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: role || "User"
    }
  });

  res.status(201).json({massage: "User successfuly rigister ", userId: newUser.id})


}catch(error){
res.status(500).json({ message: "Server Error", error: error.message });
}
}

//login
const login = async (req, res)=>{
  try{
    const {email, password} = req.body;
    //check field are fill
    if(!email, !password){
      return res.status(400).json({massage:"please enter email & password"})
    }

    // find user in data base
    const user = await prisma.user.findUnique({
      where: {email: email}
    })
    if(!user){
      return res.status(400).json({massage: "Do not match this email in record"})
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch){
      return res.status(400).json({massage: "Password is wrong"})
    }

    const token = jwt.sign(
      {
        id:user.id, role: user.role,
      },
      process.env.JWT_SECRET,
      {expiresIn: "1d"}
    );

    res.status(201).json({
      massage: "Login Successful",
      token: token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role
      }
    })

  }catch(error){
    res.status(500).json({ message: "Server Error", error: error.message });
  }

}

module.exports = { register, login };
