/**
 * This contains all the fun stuff to start a Jacktrip client
 */

import { StartJacktripType } from '../enums';
import {
  JacktripHubClientParams,
  RunningCommand,
  OptionalParams,
} from '../interfaces';
import { startJacktripAsync } from './JacktripAsync';
import { buildJacktripHubClientArgs } from './JacktripArgs';
import { spawnJacktrip } from './JacktripSpawn';

/**
 * Start a JackTrip Hub Client
 * @param param0 JacktripHubClientParams
 * @returns RunningCommand
 */
export const startJacktripHubClient = (
  jacktripHubClientParams: JacktripHubClientParams,
  optionalParams: OptionalParams
): RunningCommand =>
  spawnJacktrip(
    buildJacktripHubClientArgs(jacktripHubClientParams),
    jacktripHubClientParams,
    optionalParams
  );

/**
 * Starts a Jacktrip Hub Client and waits until the server is fully started.
 * @param param0 JacktripClientParams
 * @returns Promise<RunningCommand>
 */
export const startJacktripHubClientAsync = (
  jacktripHubClientParams: JacktripHubClientParams,
  optionalParams: OptionalParams
): Promise<RunningCommand> =>
  startJacktripAsync(
    jacktripHubClientParams,
    StartJacktripType.HubClient,
    optionalParams
  );
