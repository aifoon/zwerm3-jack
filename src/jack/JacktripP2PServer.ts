/**
 * This contains all the fun stuff to start a Jacktrip P2P server
 */

import { StartJacktripType } from '../enums';
import {
  RunningCommand,
  OptionalParams,
  JacktripP2PServerParams,
} from '../interfaces';
import { startJacktripAsync } from './JacktripAsync';
import { buildJacktripP2PServerArgs } from './JacktripArgs';
import { spawnJacktrip } from './JacktripSpawn';

/**
 * Start a JackTrip P2P Server
 * @param param0 JacktripP2PServerParams
 * @returns RunningCommand
 */
export const startJacktripP2PServer = (
  jacktripP2PServerParams: JacktripP2PServerParams,
  optionalParams: OptionalParams
): RunningCommand =>
  spawnJacktrip(
    buildJacktripP2PServerArgs(jacktripP2PServerParams),
    jacktripP2PServerParams,
    optionalParams
  );

/**
 * Starts a Jacktrip P2P Server and waits until the server is fully started.
 * @param param0 JacktripClientParams
 * @returns Promise<RunningCommand>
 */
export const startJacktripP2PServerAsync = (
  jacktripP2PServerParams: JacktripP2PServerParams,
  optionalParams: OptionalParams
): Promise<RunningCommand> =>
  startJacktripAsync(
    jacktripP2PServerParams,
    StartJacktripType.P2PServer,
    optionalParams
  );
