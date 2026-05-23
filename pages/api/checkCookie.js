import executeQuery from '/lib/db';

export default async function checkCookies(req, res) {
    const body = req.body

    let email = body.emailCookie;
    let token = body.tokenCookie;

    const query = await executeQuery({
        query: 'SELECT 1 from `Users` ' +
               'where `Email` = ? and `Token` = ? and `DateCreated` ' +
               'BETWEEN DATE_SUB(NOW(), INTERVAL 30 DAY) AND NOW()',
        values: [email, token]
    });

    if(query[0] !== undefined) {
        res.status(200).json({ data: `${res}` })
        return true;
    }

    res.status(400).json({ data: `${res}` })
    return false;
} 