import { registerAs } from '@nestjs/config';

export interface KafkaConfigShape {
  brokers: string[];
  clientId: string;
  groupId: string;
  topicTripInvite: string;
}

export const kafkaConfig = registerAs(
  'kafka',
  (): KafkaConfigShape => ({
    brokers: (process.env.KAFKA_BROKERS ?? '')
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean),
    clientId: process.env.KAFKA_CLIENT_ID ?? 'mayahtrip-api',
    groupId: process.env.KAFKA_GROUP_ID ?? 'mayahtrip-notification',
    topicTripInvite: process.env.KAFKA_TOPIC_TRIP_INVITE ?? 'notification.trip_invite',
  }),
);
