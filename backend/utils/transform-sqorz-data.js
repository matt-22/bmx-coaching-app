import { compileService } from "@angular/compiler"

export function transformSqorzRaceEventData(eventData) {
    // passed in param is the raw race event data json from sqorz
    console.log('start transformSqorzRaceEventData()')

    // this returns a json object, made up of 1 root level property "timingRecords"
    // "timingRecords is an array of objects, ecah object in that array is a riders race result for a moto"

    const cleanedTimigRecords = { timingRecords: [] } // all timing records, ie what will be returned

    for (const classes of eventData.classRanks) {
        for (const competitor of classes.competitorRankSummaries) {
            for (const competitorDetail of competitor.competitorRankDetails) {

                // check if the rider has a raceposition. If they don't they didn't race in this moto
                // this happens in the final for riders that didn't make the final

                if (competitorDetail?.racePosition === undefined ||
                    competitorDetail?.racePosition === null ||
                    competitorDetail?.racePosition === ''
                ) {
                    continue // skip to the code below and jumpt to the next for loop
                }

                cleanedTimigRecords.timingRecords.push({
                    sqorzEventId: eventData.eventSummary.eventId,
                    sqorzClassCode: classes.classCode,
                    sqorzClassType: classes.classType,
                    acRiderId: competitor.memberId,
                    firstName: competitor.firstName,
                    lastName: competitor.lastName,
                    age: competitor.age,
                    gender: competitor.gender,
                    sqorzPhaseCode: competitorDetail.phaseCode,
                    sqorzPhaseName: competitorDetail.phaseName,
                    sqorzRacePosition: competitorDetail.racePosition,
                    sqorzRaceResult: competitorDetail.result,
                    sqorzRaceRank: competitorDetail.rank,
                    sqorzHillTime: competitorDetail?.hillTime ?? null,
                    sqorzCornerTime: competitorDetail?.cornerTime ?? null,
                    sqorzLapTime: competitorDetail?.time ?? null
                })
                
            }
        }

    }

    const missingPosition = cleanedTimigRecords.timingRecords.filter(
        record => record.sqorzRacePosition === undefined || record.sqorzRacePosition === null || record.sqorzRacePosition === '' || record.sqorzRacePosition === '10'
    )
    console.log(`found ${missingPosition.length} records missing racePosition`)
    console.log(missingPosition[0])

    const memberIdTooLong = cleanedTimigRecords.timingRecords.filter(
        record => record.acRiderId.length > 10
    )
    console.log(`Found ${memberIdTooLong.length} records with a memberId too long`)
    console.log(memberIdTooLong[0])

    //console.log(JSON.stringify(cleanedTimigRecords, null, 2))
    console.log('end transformSqorzRaceEventData()')

    return cleanedTimigRecords
}