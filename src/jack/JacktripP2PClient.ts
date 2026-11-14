/**
 * This contains all the fun stuff to start a Jacktrip client
 */

import { StartJacktripType } from '../enums';
import {
  RunningCommand,
  OptionalParams,
  JacktripP2PClientParams,
  JacktripP2PClient,
} from '../interfaces';
import { startJacktripAsync } from './JacktripAsync';
import { buildJacktripP2PClientArgs } from './JacktripArgs';
import { spawnJacktrip } from './JacktripSpawn';

/**
 * Start a JackTrip P2P Client
 * @param param0 JacktripP2PClientParams
 * @returns RunningCommand
 */
export const startJacktripP2PClient = (
  jacktripP2PClientParams: JacktripP2PClientParams,
  optionalParams: OptionalParams
): RunningCommand =>
  spawnJacktrip(
    buildJacktripP2PClientArgs(jacktripP2PClientParams),
    jacktripP2PClientParams,
    optionalParams
  );

/**
 * Starts a Jacktrip P2P Client and waits until the server is fully started.
 * @param param0 JacktripP2PClientParams
 * @returns Promise<RunningCommand>
 */
export const startJacktripP2PClientAsync = (
  jacktripP2PClientParams: JacktripP2PClientParams,
  optionalParams: OptionalParams
): Promise<RunningCommand> =>
  startJacktripAsync(
    jacktripP2PClientParams,
    StartJacktripType.P2PClient,
    optionalParams
  );

/**
 * Start Jacktrip with multiple clients, based on an array of localPorts
 * @param jacktripP2PClientParams
 * @param localPorts
 * @returns
 */
export const startJacktriptP2PMultipleClientsAsync = async (
  jacktripP2PClientParams: Omit<
    JacktripP2PClientParams,
    'localPort' | 'clientName' | 'host'
  >,
  clients: JacktripP2PClient[]
): Promise<RunningCommand[]> => {
  // validate
  if (!clients || clients.length === 0) return [];

  // create a list of promises
  const startJacktripP2PClientAsyncParams: JacktripP2PClientParams[] =
    clients.map(
      ({ localPort, clientName, host }): JacktripP2PClientParams => ({
        ...jacktripP2PClientParams,
        localPort,
        clientName,
        host,
      })
    );

  // create the promises
  const startJacktripP2PClientAsyncPromises: Promise<RunningCommand>[] =
    startJacktripP2PClientAsyncParams.map((params) =>
      startJacktripP2PClientAsync(params, {})
    );

  // execute them all
  const runningCommands: RunningCommand[] = await Promise.all(
    startJacktripP2PClientAsyncPromises
  );

  // return the running commands
  return runningCommands;
};
