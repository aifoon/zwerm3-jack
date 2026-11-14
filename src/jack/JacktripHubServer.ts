/**
 * This contains all the fun stuff to start a Jacktrip server
 */

import { StartJacktripType } from '../enums';
import {
  JacktripHubServerParams,
  RunningCommand,
  OptionalParams,
} from '../interfaces';
import { startJacktripAsync } from './JacktripAsync';
import { buildJacktripHubServerArgs } from './JacktripArgs';
import { spawnJacktrip } from './JacktripSpawn';

/**
 * Starting the Jacktrip Hub Server
 * @param param0 JacktripHubServerParams
 * @returns RunningCommand
 */
export const startJacktripHubServer = (
  jacktripHubServerParams: JacktripHubServerParams,
  optionalParams: OptionalParams
): RunningCommand =>
  spawnJacktrip(
    buildJacktripHubServerArgs(jacktripHubServerParams),
    jacktripHubServerParams,
    optionalParams
  );

/**
 * Starts a a Jacktrip Hub Server and waits until the server is fully started.
 * @param param0 JackParams channels, bufferSize & sampleRate
 * @returns Promise<RunningCommand>
 */
export const startJacktripHubServerAsync = (
  jacktripHubServerParams: JacktripHubServerParams,
  optionalParams: OptionalParams
): Promise<RunningCommand> =>
  startJacktripAsync(
    jacktripHubServerParams,
    StartJacktripType.HubServer,
    optionalParams
  );
