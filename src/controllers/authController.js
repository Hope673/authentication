const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')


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
        console.log(result)
        res.status(201).json({'success': `New user ${username} created!`})
        
    }
    catch(err){
        res.status(500).json({'message': err.message })
    }
}

const handleLogin = async (req, res) => {
    const { username, password} = req.body
    if (!username || !password) return res.status(400).json({'message': 'Username and password are required.'})
    const foundUser = await User.findOne({username}).exec()
    if (!foundUser) return res.status(401).json({message: "error"}) //unauthorized
    // verify password
    const match = await bcrypt.compare(password, foundUser.password)
    if (match) {
        const roles = Object.values(foundUser.roles).filter(Boolean)
        // create JWT
        const accessToken = jwt.sign(
            { 'UserInfo': {
                'username': foundUser.username,
                'roles': roles
                }
            },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '30m'}
        )
        const refreshToken = jwt.sign(
            {'username': foundUser.username},
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: '1d'}
        )
        // saving refresh token with current user
        foundUser.refreshToken = refreshToken
        const result = await foundUser.save()

        //please look for the meaning of thid. he said  it is not available to the javascript. it is not 100 percent secure.
        res.cookie('jwt', refreshToken, {httpOnly: true, sameSite:'none', /* secure:'true' */ maxAge: 24 * 60* 60 * 1000})
        res.json({roles, accessToken})
        //res.json({'success': `Welcome ${user} is logged in!`})
    } else {
        return res.sendStatus(401) //unauthorized
    } 
        
    
}

const logout =  async (req, res) => {
    //on client, also delete the access token
    const cookies = req.cookies
    if (!cookies?.jwt) return res.sendStatus(204) //No content
    const refreshToken = cookies.jwt

    //is refresh token in db?
    const foundUser = await User.findOne({ refreshToken }).exec()
    if (!foundUser) {
        res.clearCookie('jwt', {httpOnly: true, sameSite:'none', secure:true, })
        return res.sendStatus(204) //No content
    }
    //delete refresh token in db
    foundUser.refreshToken = ''
    const result = await foundUser.save()
    res.clearCookie('jwt', {httpOnly: true, sameSite:'none', secure:true,}) // secure: true - only serves on https
    res.sendStatus(204) //No content
    
}    

const refresh =  async (req, res) => {
    const cookies = req.cookies
    if (!cookies?.jwt) return res.sendStatus(401) //Unauthorized
    console.log(cookies.jwt)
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
                { expiresIn: '30s' }
            )
            res.json({ accessToken })
        }
    )
     
}

module.exports = { handleRegister, handleLogin, logout, refresh}