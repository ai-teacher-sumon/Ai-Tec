import * as googleTTS from 'google-tts-api';

export async function getSimpleTTS(text: string, lang: string = 'bn'): Promise<string> {
  const url = googleTTS.getAudioUrl(text, {
    lang: lang,
    slow: false,
    host: 'https://translate.google.com',
  });
  return url;
}
