# API

This document describes the API endpoints exposed by Chirpy.

## Endpoints

### Summary
#### Users
* [POST /users](#post-users) - Create a new user account (register)
* [PUT /users](#put-users) - Update user account details
* [POST /login](#post-login) - Authenticate user and provide tokens (login)
* [POST /refresh](#post-refresh) - Refresh access token using refresh token (stay logged in)
* [POST /revoke](#post-revoke) - Revoke user session tokens (logout)
#### Chirps
* [POST /chirps](#post-chirps) - Create a new chirp
* [GET /chirps](#get-chirps) - Retrieve a list of chirps
* [GET /chirps/:chirpID](#get-chirpschirpid) - Retrieve a specific chirp by ID
* [DELETE /chirps/:chirpID](#delete-chirpschirpid) - Delete a specific chirp by ID
#### Webhooks
* [POST /polka/webhooks](#post-polkawebhooks) - Handle Polka webhook events

### POST /users

Create a new user.

#### Request Body

* `email`: string, required
* `password`: string, required

#### Response

* `id`: string, the ID of the newly created user
* `createdAt`: date, the date the user was created
* `updatedAt`: date, the date the user was last updated
* `email`: string, the email address of the user
* `isChirpyRed`: boolean, whether the user is a Chirpy Red user

### POST /login

Login a user.

#### Request Body

* `email`: string, required
* `password`: string, required

#### Response

* `id`: string, the ID of the user
* `token`: string, the JWT token for the user
* `refreshToken`: string, the refresh token for the user

### GET /users/:id

Get a user by ID.

#### Request Parameters

* `id`: string, required, the ID of the user to retrieve

#### Response

* `id`: string, the ID of the user
* `createdAt`: date, the date the user was created
* `updatedAt`: date, the date the user was last updated
* `email`: string, the email address of the user
* `isChirpyRed`: boolean, whether the user is a Chirpy Red user

### DELETE /users/:id

Delete a user by ID.

#### Request Parameters

* `id`: string, required, the ID of the user to delete

#### Response

* No response body

### POST /chirps

Create a new chirp.

#### Request Body

* `text`: string, required, the text of the chirp
* `userId`: string, required, the ID of the user who created the chirp

#### Response

* `id`: string, the ID of the newly created chirp
* `createdAt`: date, the date the chirp was created
* `updatedAt`: date, the date the chirp was last updated
* `text`: string, the text of the chirp
* `userId`: string, the ID of the user who created the chirp
### GET /chirps

Get a list of all chirps.

#### Request Query Parameters

* `userId`: string, optional, the ID of the user who created the chirp
* `sort`: string, optional, the order to sort the chirps by

#### Response

* An array of chirps, each with the following properties:
	+ `id`: string, the ID of the chirp
	+ `createdAt`: date, the date the chirp was created
	+ `updatedAt`: date, the date the chirp was last updated
	+ `text`: string, the text of the chirp
	+ `userId`: string, the ID of the user who created the chirp

### GET /chirps/:id

Get a chirp by ID.

#### Request Parameters

* `id`: string, required, the ID of the chirp to retrieve

#### Response

* `id`: string, the ID of the chirp
* `createdAt`: date, the date the chirp was created
* `updatedAt`: date, the date the chirp was last updated
* `text`: string, the text of the chirp
* `userId`: string, the ID of the user who created the chirp

### DELETE /chirps/:id

Delete a chirp by ID.

#### Request Parameters

* `id`: string, required, the ID of the chirp to delete

#### Response

* No response body
