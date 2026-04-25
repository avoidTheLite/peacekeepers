import { registerScenario } from './runner.ts';
import { stripeCascade } from './scenarios/stripe-cascade.ts';
import { greyFailure } from './scenarios/grey-failure.ts';
import { siegeOfIronGate } from './scenarios/siege-of-iron-gate.ts';
import { corruptedCourier } from './scenarios/corrupted-courier.ts';

// Register all built-in scenarios on module load
registerScenario('stripe-cascade', async () => stripeCascade);
registerScenario('grey-failure', async () => greyFailure);
registerScenario('siege-of-iron-gate', async () => siegeOfIronGate);
registerScenario('corrupted-courier', async () => corruptedCourier);

export { registerScenario, loadScenario, listScenarios, DemoRunner } from './runner.ts';
