import { transformSqorzRaceEventData } from "../utils/transform-sqorz-data.js"

const OUR_SQORZ_API_PREFIX = 'https://our.sqorz.com/json/event'

export async function getSqorzEventData(eventId) {

    console.log('start getSqorzEventData()')
    // fetch the event data/json from sqorz
    const sqorzResponse = await fetch(`${OUR_SQORZ_API_PREFIX}/${eventId}`)

    // check if external sqorz api returned an error
        if (!sqorzResponse.ok) {
            throw new Error(
                `External API request failed with status ${sqorzResponse.status}`
            )
        }

        const sqorzEventData = await sqorzResponse.json()
        //console.log(sqorzEventData)

        // call transformation service and return transformed data as json
        // transformation service returns a json object, inside that object is an array of object
        // where each object in the array is a riders race results from a moto
        console.log('end getSqorzEventData()')
        return transformSqorzRaceEventData(sqorzEventData)
        //return sqorzEventData
    
}