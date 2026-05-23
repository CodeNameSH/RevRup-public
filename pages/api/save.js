import executeQuery from '/lib/db';

async function isAuthenticated(req) {
  const email = req.cookies?.email;
  const token = req.cookies?.token;
  if (!email || !token) return false;

  const result = await executeQuery({
    query: 'SELECT 1 FROM `Users` WHERE `Email` = ? AND `Token` = ? AND `DateCreated` BETWEEN DATE_SUB(NOW(), INTERVAL 30 DAY) AND NOW()',
    values: [email, token]
  });
  return result[0] !== undefined;
}

export default async function handler(req, res) {
  if (!await isAuthenticated(req)) {
    return res.status(401).json({ data: 'Unauthorized' });
  }

  const body = req.body;

  if (!body.title || !body.mainText) {
    return res.status(400).json({ data: 'Title or maintext not found.' })
  }

  await saveToDatabase(body);

  // Sends a HTTP success code
  res.status(200).json({ data: `${body.title}` })
}

async function saveToDatabase(body){
  if(body.id >= 1){
    //if no photo, don't overwrite
    if(body.photo === '') {
      const query = await executeQuery({
        query: 'UPDATE `Resource` SET `Title` = ?, `MainText` = ? WHERE Id = ?',
        values: [body.title, body.mainText, body.id]
      });
    }
    //save the photo too
    else {
      const query = await executeQuery({
        query: 'UPDATE `Resource` SET `Title` = ?, `MainText` = ?, `PhotoUrl` = ? WHERE Id = ?',
        values: [body.title, body.mainText, body.photo, body.id]
      });
    }
  }
  else{
    let url = '/articles/' + body.title.replaceAll(' ', '_');
    const query = await executeQuery({
      query: 'INSERT INTO `Resource` (`Title`, `MainText`, `PhotoUrl`, `ContentType`, `Author`, `UpdatedBy`, `Url`) VALUES (?,?,?,?,?,?,?)',
      values: [body.title, body.mainText, body.photo, 'article', body.author || 'Admin', 1, url]
    });
  }
}