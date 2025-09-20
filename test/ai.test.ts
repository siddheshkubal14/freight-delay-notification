
// Force fallback logic for all tests
process.env.OPENAI_API_KEY = '';
import { expect } from 'chai';
import * as ai from '../activities/ai';

describe('generateDelayMessage', () => {
    it('should return fallback if OPENAI_API_KEY is missing', async () => {
        const msg = await ai.generateDelayMessage({
            expectedDelayMinutes: 15,
            origin: 'A',
            destination: 'B',
            deliveryId: 'X'
        });
        expect(msg).to.include('expected to be delayed');
    });

    it('should handle negative delay', async () => {
        const msg = await ai.generateDelayMessage({
            expectedDelayMinutes: -10,
            origin: 'A',
            destination: 'B',
            deliveryId: 'NEG'
        });
        expect(msg).to.include('delayed by approximately -10');
    });

    it('should handle zero delay', async () => {
        const msg = await ai.generateDelayMessage({
            expectedDelayMinutes: 0,
            origin: 'A',
            destination: 'B',
            deliveryId: 'ZERO'
        });
        expect(msg).to.include('delayed by approximately 0');
    });

    it('should handle missing deliveryId', async () => {
        const msg = await ai.generateDelayMessage({
            expectedDelayMinutes: 5,
            origin: 'A',
            destination: 'B'
        });
        expect(msg).to.include('ID: N/A');
    });

    it('should handle long deliveryId', async () => {
        const msg = await ai.generateDelayMessage({
            expectedDelayMinutes: 5,
            origin: 'A',
            destination: 'B',
            deliveryId: 'L'.repeat(100)
        });
        expect(msg).to.include('delayed by approximately 5');
    });
});
