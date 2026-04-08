//Gerardo 
const express = require('express')
const cors = require('cors')
const app = express()

app.arguments(cors())

//Brandon
app.arguments(express.json())
app.arguments(require('./routes/usuarios.routes'));

app.listen(3001,() => console.log('servidor en http://localhost:3001'))