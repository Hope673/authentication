require('dotenv').config()
const express = require('express')
const app = express()

const cors = require('cors')
const corsOptions = require('./config/corsOptions')
const verifyJWT = require('./middleware/verifyJWT')
const cookieParser = require('cookie-parser')
const credentials = require('./middleware/credentials')
const connectDB = require('./config/connectDB')

const PORT = process.env.PORT || 3000

app.use(credentials)
app.use(cors(corsOptions))

app.use(express.urlencoded({ extended: false }));

app.use(express.json())

app.use(cookieParser())
app.get('/', (req, res) => {
    res.json({message: "Working"})
})
app.use('/api/register', require('./routes/register'))
app.use('/api/auth', require('./routes/auth'))
app.use('/api/refresh', require('./routes/refresh'))
app.use('/api/logout', require('./routes/logout'))
app.use(verifyJWT)
app.use('/api/employees', require('./routes/api/employees'))
app.use('/api/user', require('./routes/api/user'))


app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send(err.message)
})

connectDB(process.env.mongo_url)
    .then(() => {
        app.listen(PORT, () => console.log(`Server runing on PORT ${PORT}`))
    })
    .catch((err) => {
        console.error('Startup failed:', err.message);
        process.exit(1);
    })