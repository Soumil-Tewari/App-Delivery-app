var express=require('express');
var Database=require('better-sqlite3');
const nodemailer = require("nodemailer");
var db=new Database("tracking.db");
var app=express();
app.use(express.static('public'));
app.use(express.json());
let customerLocation = null;
let driverLocation = null;
let otp=null;
db.prepare(`CREATE TABLE IF NOT EXISTS tracking (
    id INTEGER PRIMARY KEY,
    orderId INTEGER NOT NULL,lat REAL NOT NULL,lng REAL NOT NULL,timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)`).run();
db.prepare(`CREATE TABLE IF NOT EXISTS users (
    username text PRIMARY KEY,
    password text NOT NULL,
    college text NOT NULL
)`).run();
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "", 
    pass: ""       
  }
});

transporter.verify((err, success) => {
  if (err) {
    console.log("Error:", err);
  }});


app.post("/login",(req,res)=>
{
    const {username,password}=req.body;
    const stmt=db.prepare(`SELECT * FROM users WHERE username=? AND password=?`);
    const userData=stmt.get(username,password);
    if(userData)
    {
        res.json({success:true});
    }
    else
    {
        res.json({success:false,message:"Invalid credentials"});
    }
    
})
app.post("/signup", (req, res) => {
  const { username, password,college } = req.body;

  try {
    const stmt = db.prepare(`
      INSERT INTO users (username, password,college)
      VALUES (?, ?,?)
    `);

    stmt.run(username, password,college);

    res.json({ success: true });

  } catch (err) {
    if (err.message.includes("UNIQUE")) {
      res.json({ success: false, message: "Username already exists" });
    } else {
      res.json({ success: false, message: "DB Error: " + err.message });
    }
  }
});
app.post("/save", (req, res) => {
    const { lat, lng } = req.body;
    customerLocation = { lat, lng, timestamp: Date.now() };
    res.json({ success: true });
    console.log("Location saved:", customerLocation);
});

app.get("/location", (req, res) => {
    if (customerLocation) {
        res.json({ success: true, location: customerLocation });}
});
app.post("/update-location", (req, res) => {
    const { lat, lng } = req.body;
    driverLocation= { lat, lng, timestamp: Date.now() };
    res.json({ success: true });
})
app.get("/getUpdate-location", (req, res) => {
    if (driverLocation) {
        res.json({success:true,location:driverLocation});
    
    }});

app.get("/")
app.post("/checkout",(req,res)=>
{
    const {name, email,mobile, tracking}=req.body;
    otp=Math.floor(1000 + Math.random() * 9000);
     let mailOptions = {
    from: "caryminatiiiii@gmail.com",
    to: `${email}`,
    subject: "Order received",
    html: `Order received From ${name}<br> 
           
           Mobile No: ${mobile}<br> 
           Otp:${otp}<br>
           Email id: ${email}<br> 
            Tracking No: ${tracking}<br>
           Delivery within 10 minutes`
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      return console.log("Error:", err);
    }
    console.log("Email sent: " + info.response);
    res.status(200).json({ message: "Order saved" });
  });
  

 
  
  
  
  
  
  
  });
app.post("/verify-otp",(req,res)=>
{   
    const {motp}=req.body;
    console.log(motp);
    if(parseInt(motp)===otp)
    {
        res.json({success:true,message:"OTP verified successfully"});
    }
    else
    {
        res.json({success:false,message:"Incorrect OTP"});
    }
});
app.listen(8080);
