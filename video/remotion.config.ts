import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709'); // the colour setting phones and social apps expect
Config.setConcurrency(2); // keeps memory use low on a small laptop
Config.setOverwriteOutput(true);
