const express = require('express')
const api = require('./api')
const middleware = require('./middleware')
const bodyParser = require('body-parser')

// Set the port
const port = process.env.PORT || 3000

// Boot the app
const app = express()

// Register the public directory
app.use(express.static(__dirname + '/public'));

// register the routes
app.use(bodyParser.json())
app.use(middleware.cors)

// Register root route
app.get('/', api.handleRoot)

// Register Products routes
app.get('/products', api.listProducts)
app.get('/products/:id', api.getProduct)
app.put('/products/:id', api.editProduct)
app.delete('/products/:id', api.deleteProduct)
app.post('/products', api.createProduct)

// Register Order Routes
app.get('/orders', api.listOrders)
app.post('/orders', api.createOrder)
// edit and delete routes
app.put('/orders/:id', api.editOrder)

// Importing the app for Supertest must not open a listening server.
app.use(middleware.notFound)
app.use(middleware.handleError)

module.exports = app
if (require.main === module) {
  const db = require('./db')
  db.connection.asPromise()
    .then(() => app.listen(port, () => console.log(`Server listening on port ${port}`)))
    .catch(async () => {
      console.error('Unable to connect to MongoDB. Check MONGODB_URI.')
      await db.disconnect()
      process.exitCode = 1
    })
}
