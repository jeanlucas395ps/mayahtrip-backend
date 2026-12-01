import { registerAs } from '@nestjs/config';

export interface KafkaConfigShape {
  brokers: string[];
  clientId: string;
  groupId: string;
  groupIdCatalog: string;
  topicTripInvite: string;
  topicPlaceUpsert: string;
  topicItineraryGeneration: string;
  topicPushDelivery: string;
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
    groupIdCatalog: process.env.KAFKA_GROUP_ID_CATALOG ?? 'mayahtrip-catalog',
    topicTripInvite: process.env.KAFKA_TOPIC_TRIP_INVITE ?? 'notification.trip_invite',
    topicPlaceUpsert: process.env.KAFKA_TOPIC_PLACE_UPSERT ?? 'catalog.place_upsert',
    topicItineraryGeneration: process.env.KAFKA_TOPIC_ITINERARY_GENERATION ?? 'itinerary.generation_requested',
    topicPushDelivery: process.env.KAFKA_TOPIC_PUSH_DELIVERY ?? 'notification.delivery_push',
  }),
);
