import { razerCrc } from '../../lib/checksum';

export const manifest: Manifest = {
	id: 'razer/razer-pwm-controller',
	name: 'Razer PWM Controller',
	vendor: 'razer',
	kind: 'controller',
	usb: [{ vid: 0x1532, pid: 0x0f3c }],
	grid: [1, 1],
	conflicts: [],
	controls: [],
};

const ConnectedFans: any[] = [];
let savedPollFanTimer = Date.now();
const PollModeInternal = 3000;

export function lacksOnBoardLeds() {
	return true;
}

export function init(): void {
	burstFans();
}

export function shutdown() {}

export function render(): void {
	PollFans();
}

function packetSend(packet?: any, length?: any) {
	const packetToSend = packet;
	packetToSend[89] = razerCrc(packet);
	hid.sendReport(packetToSend, length);
}

function PollFans() {
	if (Date.now() - savedPollFanTimer < PollModeInternal) {
		return;
	}

	savedPollFanTimer = Date.now();

	if (fans.disabled()) {
		return;
	}

	for (let fan = 0; fan < 8; fan++) {
		const rpm = getChannelRPM(fan);
		log(`Fan ${fan}: ${rpm}rpm`);

		if (rpm > 0 && !ConnectedFans.includes(`Fan ${fan}`)) {
			ConnectedFans.push(`Fan ${fan}`);
			fans.create(`Fan ${fan}`);
		}

		if (ConnectedFans.includes(`Fan ${fan}`)) {
			fans.setRpm(`Fan ${fan}`, rpm);

			const newSpeed = fans.normalizedLevel(`Fan ${fan}`) * 100;
			setChannelRPM(fan, newSpeed);
		}
	}
}

function burstFans() {
	if (fans.disabled()) {
		return;
	}

	log('Bursting Fans for RPM based Detection');

	for (let Channel = 0; Channel < 8; Channel++) {
		setChannelMode(Channel);
	}

	for (let Channel = 0; Channel < 8; Channel++) {
		setChannelRPM(Channel, 75);
	}
}

function setChannelMode(channel?: any) {
	const packet = [0x00, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x03, 0x0d, 0x02, 0x01, channel + 0x05, 0x04];
	packetSend(packet, 91);
	hid.pause(10);
}

function setChannelRPM(channel?: any, speed?: any) {
	const packet = [0x00, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x03, 0x0d, 0x0d, 0x01, channel + 0x05, speed];
	packetSend(packet, 91);
	hid.pause(10);
}

function getChannelRPM(channel?: any) {
	const packet = [0x00, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x06, 0x0d, 0x81, 0x01, channel + 0x05];
	packetSend(packet, 91);
	packetSend(packet, 91);
	hid.pause(10);

	const returnpacket = hid.getReport(packet, 91);
	log(returnpacket);

	const RPMHighByte = returnpacket[13];
	const RPMLowByte = returnpacket[14];
	const RPM = parseInt(RPMHighByte.toString(16) + RPMLowByte.toString(16), 16);

	return RPM;
}

export function match(endpoint: HidEndpoint) {
	return endpoint.interface === 0;
}
