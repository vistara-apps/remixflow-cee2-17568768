    import PinataClient from 'pinata';

    export const pinata = new PinataClient({
      apiKey: process.env.PINATA_API_KEY!,
      apiSecret: process.env.PINATA_API_SECRET!,
    });
  