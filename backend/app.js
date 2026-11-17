import express from 'express'
import { getUserById, createUser, getUsers, getLoginDetails, getTrackById, createTrack, getTracks, getSqorzEvents, createSqorzEvent, getSqorzEventById, getSqorzEventBySqorzEventId, insertRaceTimingRecords } from './database.js'
import argon2 from 'argon2'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { authenticateToken } from './src/middleware/authenticate-token.js'
import { getSqorzEventData } from './services/our-sqorz-api-service.js'


const app = express()
const PORT = 8080;
const API_PREFIX = '/api/v1'
const OUR_SQORZ_API_PREFIX = 'https://our.sqorz.com/json/event'

app.use(express.json()) // allow express to read JSON request bodies
app.use(cors({
    origin: 'http://localhost:4200'
}))


// ######################### Auth + login ##########################

// post request that recieves username and (unhashed) password from login page/form
// these details are used to query the DB for an existing user, if one exists with
// that email, it returns their id, eamil and password_hash
// it checks that the entered password matches the password_hash
app.post("/api/v1/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body

        //  check that the email and password in the request are strings, before sending to the database
        if (typeof email !== 'string' || typeof password !== 'string' ||
            !email.trim() || !password
        ) { // if email or password is not a string or empty, return a 400 error
            return res.status(400).json({
                message: 'Email and password are required.'
            })
        }

        // query the db using the email sent in the request
        const loginDetails = await getLoginDetails(email)

        // if no record is returned from the db return an error in the response
        if (!loginDetails) {
            return res.status(401).json({
                message: 'Invalid username or password!'
            })
        }
        // if a record is returned, a user exists with that email, compare the password in the request with the password_hash from the db
        const passwordIsValid = await argon2.verify(loginDetails.password_hash, password)

        if (!passwordIsValid) { // if the password in the request does not match the db, return 401 in the reponse
            return res.status(401).json({
                message: 'Invalid username or password!'
            })
        }

        // if they match, create JWT token
        const token = jwt.sign(
            { sub: String(loginDetails.id) },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        )
        // and return a 200 success in the response, along with the user object and jwt token
        res.status(200).json({
            token,
            user: {
                id: loginDetails.id,
                email: loginDetails.email,
                profileComplete: Boolean(loginDetails.profile_complete)
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: `Something went wrong and credentials couldn't be validated`
        })
    }
})

// ####################### End  Auth + login #######################


// ######################## Users + Profile ########################

// post request used to create/register a new user
app.post("/api/v1/users", async (req, res) => {
    try {
        const { email, password } = req.body
        const passwordHash = await argon2.hash(password, { type: argon2.argon2id }) // hash the password before sending to mysql
        const user = await createUser(email, passwordHash)
        res.status(201).send(user)
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                code: 'EMAIL_ALREADY_EXISTS',
                message: "An account with this email address already exists."
            })
        }
        console.error('Registration error:', error)
        return res.status(500).json({
            message: 'Unable to create your account.'
        })
    }
})


// get user by id, returns their profile, excluding password_hash
app.get("/api/v1/users/:id", authenticateToken, async (req, res) => {
    const id = req.params.id
    const user = await getUserById(id)
    //res.send(user)
    //res.send("This should be the users list")
    res.status(200).json({
        user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName
        }
    })
})


// get all users
app.get("/api/v1/users", authenticateToken, async (req, res) => {
    const users = await getUsers()
    res.send(users)
})


// ###################### End Users + Profile ######################


// ############################ Tracks #############################

// create new track
app.post(`${API_PREFIX}/tracks`, async (req, res) => {
    try {
        const { trackName } = req.body
        const track = await createTrack(trackName)
        res.status(201).send(track)
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                code: 'TRACK_ALREADY_EXISTS',
                message: "A track with this name already exists."
            })
        }
        console.error('Track creation error:', error)
        return res.status(500).json({
            message: 'Unable to create the new track.'
        })
    }
})
// get track by id, returns track_name
app.get(`${API_PREFIX}/tracks/:id`, async (req, res) => {
    const id = req.params.id
    const track = await getTrackById(id)

    res.status(200).json({
        track: {
            id: track.id,
            trackName: track.track_name
        }
    })
})

// get all tracks
app.get(`${API_PREFIX}/tracks`, async (req, res) => {
    const tracks = await getTracks()
    res.send(tracks)
})

// ########################## End Tracks ###########################

// ######################### Sqorz Events ##########################

// create a sqorz event
app.post(`${API_PREFIX}/sqorz-events`, async (req, res) => {
    try {
        const { eventId, eventName, eventDate, trackId } = req.body
        const sqorzEvent = await createSqorzEvent(eventId, eventName, eventDate, trackId)
        res.status(201).send(sqorzEvent)
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                code: 'SQORZ_EVENT_ALREADY_EXISTS',
                message: `A Sqorz event with id ${eventId} already exists.`
            })
        }
        console.error('Track creation error:', error)
        return res.status(500).json({
            message: 'Unable to create the new track.'
        })

    }
})

// get all events
app.get(`${API_PREFIX}/sqorz-events`, async (req, res) => {
    const sqorzEvents = await getSqorzEvents()
    res.send(sqorzEvents)
})

// get sqorz event by id
app.get(`${API_PREFIX}/sqorz-events/:id`, async (req, res) => {
    try {
        const id = req.params.id

        // 1. query the db with supplied id
        const sqorzEvent = await getSqorzEventById(id)

        // 2. check if a record was returned
        if (!sqorzEvent) {
            return res.status(404).json({
                code: 'SQORZ_EVENT_ID_DOES_NOT_EXIST',
                message: 'No Sqorz event with that ID could be found'
            })
        }

        // 3. return the found record
        res.status(200).send(sqorzEvent)

    } catch (error) {
        return res.status(500).json({
            message: `Unable to get Sqorz event. Error details: ${error}`
        })
    }

})

app.post(`${API_PREFIX}/sqorz-events/fetch-event-records/:id`, async (req, res) => {

        const eventId = req.params.id // sqorz event id

        // call function to get data from sqorz event using the sqorz event id
        // function will return data as race result records, each record is a riders results for a race
        // for example 1 record is my result + times for moto 1, another records is another riders result for moto 1
        const eventRecords = await getSqorzEventData(eventId)

        // insert the race result records into the DB, by calling inseretRaceTimingRecords(timingRecords, myEventId)
        // 1. get the eventId from the events table, in this case it is not the sqorz event id, but the mysql event id
        const eventRecord = await getSqorzEventBySqorzEventId(eventId) // returns a row from the sqorz_events mysql table

        const insertResult = await insertRaceTimingRecords(eventRecords.timingRecords, eventRecord.id)

        res.status(201).send(insertResult)


})

// ######################## End Sqorz Events #######################


// global error handler
app.use((err, req, res, next) => {
    console.error(err.stack); // log the full error on the server for debugging

    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            message: 'A record with this value already exists.'
        })
    }

    if (err.code === 'ER_BAD_FIELD_ERROR') {
        console.log(`Database or Server error: ${err}`)
        return res.status(500).json({
            message: `${err.statusCode}`
        })
    }

    if (err.code === 'ER_BAD_NULL_ERROR') {
        console.log(`ER_BAD_NULL_ERROR, missing required field: ${err.sqlMessage}`)
        return res.status(400).json({
            message: 'Missing required field'
        })
    }

    if (err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD') {
        console.log(`ER_TRUNCATED_WRONG_VALUE_FOR_FIELD, sqlMessage: ${err.sqlMessage}`)
        return res.status(400).json({
            message: 'Invalid numeric or decimal value provided'
        })
    }

    if (err.code === 'ER_DATA_TOO_LONG') {
        console.log(`ER_DATA_TOO_LONG, sqlMessage: ${err.sqlMessage}`)
        return res.status(400).json({
            message: 'One of the provided values exceeds the macimum allowed length'
        })
    }


    res.status(500).send('Something broke!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})