import {Config} from '@remotion/cli/config';

// Frames are encoded to H.264 / AAC MP4 (see README). Browser for Remotion's renderer can be
// overridden with PEEKY_CHROME=/path/to/chrome when the default download is not available.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setAudioCodec('aac');
Config.setCrf(16);
if (process.env.PEEKY_CHROME) {
  Config.setBrowserExecutable(process.env.PEEKY_CHROME);
}
