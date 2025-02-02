import twilio from 'twilio';
import https from 'https';
import { configDotenv } from 'dotenv';
import { ENV_ERROR } from '../errors/Errors.js';

configDotenv();
// Twilio configuration
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

if(!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER){
    throw Error(ENV_ERROR);
}

// Ultravox configuration
const ULTRAVOX_API_KEY = process.env.ULTRAVOX_API_KEY;
const SYSTEM_PROMPT = 'You are Anjali, talk to him in Hindi, his name is Harsh and you are calling him to ask if his is coming to the wedding or not, and ask just normal conversation how he is doing and all.';

const DESTINATION_PHONE_NUMBER = '+917017446342';

const ULTRAVOX_CALL_CONFIG = {
    systemPrompt: SYSTEM_PROMPT,
    model: 'fixie-ai/ultravox',
    voice: 'Anjali-Hindi-Urdu',
    temperature: 0.3,
    firstSpeaker: 'FIRST_SPEAKER_USER',
    medium: { "twilio": {} }
};

const ULTRAVOX_API_URL = 'https://api.ultravox.ai/api/calls';

async function createUltravoxCall() {
    const request = https.request(ULTRAVOX_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-API-Key': ULTRAVOX_API_KEY
        }
    });

    return new Promise((resolve, reject) => {
        let data = '';

        request.on('response', (response) => {
            response.on('data', chunk => data += chunk);
            response.on('end', () => resolve(JSON.parse(data)));
        });

        request.on('error', reject);
        request.write(JSON.stringify(ULTRAVOX_CALL_CONFIG));
        request.end();
    });
}

async function main() {
    try {
        console.log('Creating Ultravox call...');
        // add proper types (todo)
        const data: any = await createUltravoxCall();
        console.log('Got joinUrl:', data);

        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
        const call = await client.calls.create({
            twiml: `<Response><Connect><Stream url="${data.joinUrl}"/></Connect></Response>`,
            to: DESTINATION_PHONE_NUMBER,
            // fix this (todo)
            from: TWILIO_PHONE_NUMBER!
        });

        console.log('Call initiated:', call.sid);
        // add type (todo)
    } catch (error: any) {
        console.error('Error:', error.message);
    }
}

main();