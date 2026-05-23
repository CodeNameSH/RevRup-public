import nodemailer from "nodemailer";

export default async function handler(req, res) {
  // Get data submitted in request's body.
  const body = req.body

  if (!body.email) {
    // Sends a HTTP bad request error code
    return res.status(400).json({ data: 'Email address invalid.' })
  }

  var validEmail = await checkEmail(body);

  if(body.token && body.token !== ""){
    var validToken = await checkToken(body);
    
    if(validToken){
      return res.status(200).json({ data: `${body.token}`, type: 'token', status: 200 });
    }
    else{
      return res.status(400).json({ data: 'Invalid token', type: 'token', status: 400 });
    }
  }
  // Found the name.
  // Sends a HTTP success code
  if(validEmail){
      var token = await generateToken(body.email);
      await sendEmail(token);
      res.status(200).json({data: `${body.email}`, type: 'email', status: 200});
  }
  else{
    return res.status(400).json({ data: 'Email address invalid.', type: 'email', status: 400})
  }


}

async function checkEmail(body){
  const res = await fetch('https://pastorscorner.a2hosted.com/app/api/checkEmail.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: body.email })
  });

  const json = await res.json();

    if(json && json.count === 1) {
        return true;
    }

    return false;
}

async function checkToken(body) {
  const res = await fetch('https://pastorscorner.a2hosted.com/app/api/checkToken.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: body.email, token: body.token })
  });

  const json = await res.json();

    if(json) {
        return true;
    }

    return false;
}

async function generateToken(email){
  const res = await fetch('https://pastorscorner.a2hosted.com/app/api/generateToken.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email })
  });
  
  const json = await res.json();

  if(json && json.ok){
      return json.token;
  }

    return undefined;
}



// async..await is not allowed in global scope, must use a wrapper
async function sendEmail(token) {
  // Generate test SMTP service account from ethereal.email
  // Only needed if you don't have a real mail account for testing
  //let testAccount = await nodemailer.createTestAccount();

  // create reusable transporter object using the default SMTP transport
  let transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    secure: true, // true for 465, false for other ports
    auth: {
      user: process.env.MAIL_USER, 
      pass: process.env.MAIL_PASSWORD, 
    },
  });

  // send mail with defined transport object
  let info = await transporter.sendMail({
    from: process.env.MAIL_FROM, // sender address
    to: process.env.MAIL_TO, // list of receivers
    subject: "Generated token", // Subject line
    text: "Use this token to login: " + token // plain text body
  });
}