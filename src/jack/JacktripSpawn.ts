/**
 * Starts a Jacktrip process with the given arguments
 */

import { spawn } from 'child_process';
import { OptionalParams, RunningCommand } from '../interfaces';
import { CLIParams } from '../CLIParams';
import { StartJacktripFailedException } from '../exceptions';
import { getJacktripPaths } from './JacktripPaths';

/**
 * Spawn Jacktrip and forward its output to the onLog callback
 * @param cliParams The arguments to start Jacktrip with
 * @param params The params the arguments were built from (returned as is)
 * @param param2 OptionalParams
 * @returns RunningCommand
 */
export const spawnJacktrip = (
  cliParams: CLIParams,
  params: RunningCommand['params'],
  { onLog }: OptionalParams
): RunningCommand => {
  const jacktripPaths = getJacktripPaths();

  try {
    // Create the command
    const command = `** ${jacktripPaths.jackTrip} ${cliParams.toString()}`;

    // Let them know which command we are running
    if (onLog) onLog(`Running Command: ${command}`);

    // Start the process
    const jacktripProcess = spawn(
      jacktripPaths.jackTrip,
      cliParams.toStringArray()
    );

    // Get the CLI outputs
    jacktripProcess.stdout.on('data', (data) => {
      if (onLog) onLog(data.toString());
    });
    jacktripProcess.stderr.on('data', (data) => {
      if (onLog) onLog(data.toString());
    });

    // A missing or broken binary is reported through this event; without a
    // listener it would crash the host application.
    jacktripProcess.on('error', (e) => {
      if (onLog) onLog(`Jacktrip could not be started: ${e.message}`);
    });

    // Return the command
    return { command, pid: jacktripProcess.pid, params };
  } catch (e: any) {
    throw new StartJacktripFailedException(e.message);
  }
};
