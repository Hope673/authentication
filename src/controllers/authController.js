const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const isProd = process.env.NODE_ENV === 'production';

const cookieOptions = {
    httpOnly: true,
    sameSite: isProd ? 'None' : 'Lax',
    secure: isProd,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
};

const handleLogin = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    const foundUser = await User.findOne({ username }).exec();
    if (!foundUser) {
        return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, foundUser.password);
    if (!match) {
        return res.sendStatus(401);
    }

    const roles = Object.values(foundUser.roles).filter(Boolean);

    const accessToken = jwt.sign(
        {
            UserInfo: {
                username: foundUser.username,
                roles,
            },
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '30m' }
    );

    const refreshToken = jwt.sign(
        { username: foundUser.username },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '1d' }
    );

    foundUser.refreshToken = refreshToken;
    await foundUser.save();

    res.cookie('jwt', refreshToken, cookieOptions);
    return res.json({ roles, accessToken });
};


const handleRegister = async (req, res) => {
    const { username, password } = req.body
    if (!username || !password) return res.status(400).json({ 'message': 'Username and password are required.'})
    //check for duplicate username in the db
    const duplicate = await User.findOne({username}).exec()
    if (duplicate) return res.sendStatus(409) //conflict
    try {
        //encrypt the password
        const hashedPwd = await bcrypt.hash(password, 10)
        //create and store the new user
       
        const result = await User.create ({
            username,
            password: hashedPwd
        })
        res.status(201).json({'success': `New user ${username} created!`})
        
    }
    catch(err){
        res.status(500).json({'message': err.message })
    }
}


const logout = async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) return res.sendStatus(204);

    const refreshToken = cookies.jwt;
    const foundUser = await User.findOne({ refreshToken }).exec();

    if (!foundUser) {
        res.clearCookie('jwt', {
            httpOnly: true,
            sameSite: isProd ? 'None' : 'Lax',
            secure: isProd,
            path: '/',
        });
        return res.sendStatus(204);
    }

    foundUser.refreshToken = '';
    await foundUser.save();

    res.clearCookie('jwt', {
        httpOnly: true,
        sameSite: isProd ? 'None' : 'Lax',
        secure: isProd,
        path: '/',
    });
    return res.sendStatus(204);
}; 

const refresh =  async (req, res) => {
    const cookies = req.cookies
    if (!cookies?.jwt) return res.sendStatus(401) //Unauthorized
    const refreshToken = cookies.jwt
    const foundUser = await User.findOne({ refreshToken }).exec()
    if (!foundUser) return res.sendStatus(403) //Forbidden
    // evaluate JWT
    jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        (err, decoded) => {
            if (err || foundUser.username !== decoded.username) return res.sendStatus(403)
            const roles = Object.values(foundUser.roles)
            const accessToken = jwt.sign(
                { "UserInfo": {
                    "username": decoded.username,
                    "roles": roles
                }},
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '30m' }
            )
            res.json({ accessToken, roles })
        }
    )
     
}

module.exports = { handleRegister, handleLogin, logout, refresh}