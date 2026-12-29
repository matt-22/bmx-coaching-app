import mysql from 'mysql2'
import dotenv from 'dotenv'
import { count, first } from 'rxjs'

// ********** added to app.js instead, remove from here if its working in app.js
//dotenv.config() 

console.log('MYSQL_USER configured:', Boolean(process.env.MYSQL_USER))

const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE
}).promise()


// ######################### Auth ##########################
export async function getLoginDetails(email) {
    const [rows] = await pool.query(`
        SELECT id, email, password_hash, profile_complete
        FROM users
        WHERE email = ?`,
        [email])
    return rows[0]

}

// ####################### End Auth ########################

// ######################### Users #########################
export async function getUsers() {
    const [rows] = await pool.query("SELECT id, first_name, last_name, email, created_at  FROM users")
    return rows
}

export async function getUserById(id) {
    const [rows] = await pool.query(`
        SELECT users.id, users.email, user_roles.role, people.first_name, people.last_name, people.phone_number
        FROM users
        LEFT JOIN user_roles ON users.id = user_roles.user_id
        LEFT JOIN people ON users.id = people.user_id
        WHERE users.id = ?`,
        [id])
    //console.log('from database.js id:', id)
    //console.log('from database.js rows[0]:', rows[0])
    
    const userProfile = {
        id: rows[0].id,
        email: rows[0].email,
        roles: rows.filter(row => row.role !== null).map(row => row.role),
        firstName: rows[0].first_name,
        lastName: rows[0].last_name,
        phone: rows[0].phone_number
    }
    console.log('From database.js -> getUserById, Userprofile to return:', userProfile)
    return userProfile
    //return rows[0] // returns the 1st and only object in the array, ie returns the object rather than an array
}

export async function updatePersonProfile(id, { firstName, lastName }) {
    const sql = `INSERT INTO people (user_id, first_name, last_name)
    VALUES (?, ?, ?) AS new_row
    ON DUPLICATE KEY UPDATE
    first_name = new_row.first_name,
    last_name = new_row.last_name`

    const [result] = await pool.query(sql, [id, firstName, lastName])
console.log('from database.js -> updatePersonProile, sql statement result.affectedRows:', result.affectedRows)
    return result.affectedRows
}

export async function getUserByEmail(email) {
    const [rows] = await pool.query(`
        SELECT first_name, last_name, email
        FROM users
        WHERE email = ?`,
        [email])
    return rows[0] // returns the 1st and only object in the array, ie returns the object rather than an array
}

// #########################################################
// create new user
export async function createUser(email, passwordHash) {
    const [result] = await pool.query(`
        INSERT INTO users (email, password_hash)
        VALUES (?,?)`,
        [email.trim(), passwordHash])
    const id = result.insertId // the id of the newly created user
    return getUserById(id) // get the newly created user record and return it

}
// ####################### End Users #######################


// ####################### User Roles ######################
export async function addUserRoles(userId, roles) {
    const values = roles.flatMap(role => [userId, role])
    const placeholders = roles.map(() => '(?, ?)').join(', ')

    const [result] = await pool.query(
        `INSERT INTO user_roles (user_id, role)
        VALUES ${placeholders}`, values
    )

    console.log('from database.js -> addUserRoles return result = ', result)

    return result
    
}

export async function getUserRolesByUserId(id) {
    const [rows] = await pool.query(`
        SELECT role
        FROM user_roles
        WHERE user_roles.user_id = ?`,
        [id])
    console.log('From database.js -> getUserRolesByUserId, sql result:', rows[0], ', # of rows:', rows.length)
    return rows // if the user has no roles yet, rows will have the value [], ie return rows will return []
}

// ##################### End User Roles ####################


// ######################### Tracks ########################
export async function createTrack(trackName) {
    const [result] = await pool.query(`
        INSERT INTO tracks (track_name)
        VALUES (?)`,
        [trackName])
    const id = result.insertId // the id of the newly created track
    return getTrackById(id) // get the newly created track record and return it
}

export async function getTrackById(id) {
    const [rows] = await pool.query(`
        SELECT id, track_name
        FROM tracks
        WHERE id = ?`,
        [id])
    console.log(rows[0])
    return rows[0] // returns the 1st and only object in the array, ie returns the object rather than an array
}

export async function getTracks() {
    const [rows] = await pool.query(`
        SELECT id, track_name
        FROM tracks
        ORDER BY track_name ASC`)
    return rows
}

// ####################### End Tracks ######################

// ###################### Sqorz Events #####################
export async function createSqorzEvent(sqorzEventId, sqorzEventName, sqorzEventDate, trackId) {
    const [result] = await pool.query(`
        INSERT INTO sqorz_events (sqorz_event_id, sqorz_event_name, sqorz_event_date, track_id)
        VALUES (?, ?, ?, ?)`,
        [sqorzEventId, sqorzEventName, sqorzEventDate, trackId])
    const id = result.insertId
    return getSqorzEventById(id)
}

export async function getSqorzEventById(id) { // this uses the auto generated id from mysql
    const [rows] = await pool.query(`
        SELECT * FROM sqorz_events
        WHERE id = ?`,
        [id])
    return rows[0]
}

export async function getSqorzEventBySqorzEventId(sqorzEventId) {
    console.log('start getSqorzEventBySqorzEventId()')
    const [rows] = await pool.query(`
        SELECT * FROM sqorz_events
        WHERE sqorz_event_id = ?`,
        [sqorzEventId])
    console.log('end getSqorzEventBySqorzEventId()')
    return rows[0]
}

export async function getSqorzEvents() {
    const [rows] = await pool.query(`
        SELECT * FROM sqorz_events
        ORDER BY sqorz_event_date DESC`)
    return rows
}
// #################### End Sqorz Events ###################


// ############### Sqorz Event Timing Records ##############

// insert/create race result timing records into db
export async function insertRaceTimingRecords(timingRecords, myEventId) {
    console.log('start inseretRaceTimingRecords')
    if (timingRecords.length === 0) {
        console.log('no timing records recieved, ie length is zero')
        return;
    }

    const sqlValues = timingRecords.map(timingRecord => [
        myEventId,
        timingRecord.sqorzClassCode,
        timingRecord.sqorzClassType,
        timingRecord.sqorzPhaseCode,
        timingRecord.sqorzPhaseName,
        timingRecord.acRiderId,
        timingRecord.firstName,
        timingRecord.lastName,
        timingRecord.age,
        timingRecord.gender,
        timingRecord.sqorzRacePosition,
        timingRecord.sqorzHillTime,
        timingRecord.sqorzCornerTime,
        timingRecord.sqorzLapTime,
        timingRecord.sqorzRaceResult,
        timingRecord.sqorzRaceRank
    ])

    const sqlQuery = `
    INSERT INTO race_timing_records
    (event_id, sqorz_class_code, sqorz_class_type, sqorz_phase_code, sqorz_phase_name, 
    ac_rider_id, rider_first_name, rider_last_name, sqorz_rider_age, sqorz_rider_gender,
    sqorz_race_position, sqorz_hill_time, sqorz_corner_time, sqorz_lap_time, sqorz_result, sqorz_rank)
    VALUES ?`
    console.log('about to call insert query')
    const [result] = await pool.query(sqlQuery, [sqlValues])
    console.log(result.info)
    console.log('end inseretRaceTimingRecords')
    return result
}


// ############# End Sqorz Event Timing Records ############