import { createHash } from 'node:crypto';

const DONO = `SELECT id FROM travel.trips WHERE owner_user_id = $1`;
const POSTS = `SELECT id FROM community.posts WHERE user_id = $1`;
const DIAS = `SELECT d.id FROM itinerary.itinerary_days d
  JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
  WHERE i.trip_id IN (${DONO})`;
const ROTEIROS = `SELECT id FROM itinerary.trip_itineraries WHERE trip_id IN (${DONO})`;
const PARTICIPANTES = `SELECT id FROM travel.trip_participants WHERE user_id = $1`;

/** E-mail livre para um cadastro novo. O hash não volta para o e-mail original. */
export function emailAnonimizado(userId: string): string {
  return `d${createHash('sha256').update(userId).digest('hex')}@excluido.invalid`;
}

/**
 * Apaga o conteúdo da pessoa e anonimiza a linha que a lei ainda exige.
 * A linha de identity.users permanece, com e-mail e senha inutilizados.
 * Assinatura e dado fiscal ficam nessa linha anônima — não cancelam cobrança.
 */
export function comandosDeExclusao(): string[] {
  return [
    `DELETE FROM moderation.content_review_tasks WHERE report_id IN (
       SELECT id FROM moderation.user_reports
       WHERE reporter_user_id = $1 OR reported_user_id = $1
          OR post_id IN (${POSTS})
          OR comment_id IN (SELECT id FROM community.comments WHERE user_id = $1 OR post_id IN (${POSTS}))
          OR review_id IN (SELECT id FROM community.place_reviews WHERE user_id = $1 OR post_id IN (${POSTS}))
     )`,
    `DELETE FROM moderation.user_reports
      WHERE reporter_user_id = $1 OR reported_user_id = $1
         OR post_id IN (${POSTS})
         OR comment_id IN (SELECT id FROM community.comments WHERE user_id = $1 OR post_id IN (${POSTS}))
         OR review_id IN (SELECT id FROM community.place_reviews WHERE user_id = $1 OR post_id IN (${POSTS}))`,
    `DELETE FROM community.comment_likes
      WHERE user_id = $1
         OR comment_id IN (SELECT id FROM community.comments WHERE user_id = $1 OR post_id IN (${POSTS}))`,
    `UPDATE community.comments SET parent_comment_id = NULL
      WHERE parent_comment_id IN (
        SELECT id FROM community.comments WHERE user_id = $1 OR post_id IN (${POSTS})
      )`,
    `DELETE FROM community.comments WHERE user_id = $1 OR post_id IN (${POSTS})`,
    `DELETE FROM community.post_likes WHERE user_id = $1 OR post_id IN (${POSTS})`,
    `DELETE FROM community.post_mentions WHERE mentioned_user_id = $1 OR post_id IN (${POSTS})`,
    `DELETE FROM community.saved_posts WHERE user_id = $1 OR post_id IN (${POSTS})`,
    `DELETE FROM community.post_places WHERE post_id IN (${POSTS})`,
    `DELETE FROM community.post_media WHERE post_id IN (${POSTS})`,
    `DELETE FROM community.place_review_media WHERE review_id IN (
       SELECT id FROM community.place_reviews WHERE user_id = $1 OR post_id IN (${POSTS})
     )`,
    `DELETE FROM community.place_reviews WHERE user_id = $1 OR post_id IN (${POSTS})`,
    `DELETE FROM community.posts WHERE user_id = $1`,
    `DELETE FROM community.user_follows WHERE follower_user_id = $1 OR followed_user_id = $1`,
    `DELETE FROM community.user_follow_requests WHERE requester_user_id = $1 OR target_user_id = $1`,
    `DELETE FROM community.user_blocks WHERE blocker_user_id = $1 OR blocked_user_id = $1`,
    `DELETE FROM community.user_mutes WHERE muter_user_id = $1 OR muted_user_id = $1`,
    `DELETE FROM catalog.user_search_events WHERE user_id = $1`,
    `DELETE FROM catalog.place_tip_helpful WHERE user_id = $1`,
    `DELETE FROM catalog.place_community_tips WHERE user_id = $1`,
    `DELETE FROM maya.maya_feedback
      WHERE user_id = $1
         OR conversation_id IN (SELECT id FROM maya.maya_conversations WHERE user_id = $1 OR trip_id IN (${DONO}))
         OR message_id IN (
           SELECT m.id FROM maya.maya_messages m
           JOIN maya.maya_conversations c ON c.id = m.conversation_id
           WHERE c.user_id = $1 OR c.trip_id IN (${DONO})
         )`,
    `DELETE FROM maya.maya_messages
      WHERE conversation_id IN (SELECT id FROM maya.maya_conversations WHERE user_id = $1 OR trip_id IN (${DONO}))`,
    `DELETE FROM maya.maya_usage
      WHERE user_id = $1
         OR conversation_id IN (SELECT id FROM maya.maya_conversations WHERE user_id = $1 OR trip_id IN (${DONO}))`,
    `DELETE FROM maya.maya_conversations WHERE user_id = $1 OR trip_id IN (${DONO})`,
    `DELETE FROM notification.notification_events
      WHERE notification_id IN (SELECT id FROM notification.notifications WHERE user_id = $1)`,
    `DELETE FROM notification.notification_deliveries
      WHERE notification_id IN (SELECT id FROM notification.notifications WHERE user_id = $1)`,
    `DELETE FROM notification.notifications WHERE user_id = $1`,
    `DELETE FROM notification.device_push_tokens WHERE user_id = $1`,
    `DELETE FROM itinerary.itinerary_transfers
      WHERE itinerary_day_id IN (${DIAS})
         OR from_stop_id IN (SELECT id FROM itinerary.itinerary_stops WHERE itinerary_day_id IN (${DIAS}))
         OR to_stop_id IN (SELECT id FROM itinerary.itinerary_stops WHERE itinerary_day_id IN (${DIAS}))`,
    `UPDATE itinerary.itinerary_stops SET completed_by_user_id = NULL WHERE completed_by_user_id = $1`,
    `DELETE FROM itinerary.itinerary_stops WHERE itinerary_day_id IN (${DIAS})`,
    `DELETE FROM itinerary.itinerary_days WHERE itinerary_id IN (${ROTEIROS})`,
    `DELETE FROM itinerary.itinerary_generation_results
      WHERE job_id IN (SELECT id FROM itinerary.itinerary_generation_jobs WHERE trip_id IN (${DONO}))
         OR itinerary_id IN (${ROTEIROS})`,
    `DELETE FROM itinerary.itinerary_optimization_runs WHERE itinerary_id IN (${ROTEIROS})`,
    `DELETE FROM itinerary.itinerary_generation_jobs WHERE trip_id IN (${DONO})`,
    `UPDATE travel.trips SET source_itinerary_id = NULL
      WHERE source_itinerary_id IN (${ROTEIROS}) OR owner_user_id = $1`,
    `DELETE FROM itinerary.trip_itineraries WHERE trip_id IN (${DONO})`,
    `DELETE FROM itinerary.trip_lodgings WHERE trip_id IN (${DONO})`,
    `DELETE FROM finance.settlements
      WHERE trip_id IN (${DONO})
         OR payer_participant_id IN (${PARTICIPANTES})
         OR receiver_participant_id IN (${PARTICIPANTES})`,
    `DELETE FROM finance.expense_participants
      WHERE participant_id IN (${PARTICIPANTES})
         OR expense_id IN (
           SELECT id FROM finance.expenses
           WHERE trip_id IN (${DONO}) OR created_by_user_id = $1
              OR paid_by_participant_id IN (${PARTICIPANTES})
         )`,
    `DELETE FROM finance.expenses
      WHERE trip_id IN (${DONO}) OR created_by_user_id = $1
         OR paid_by_participant_id IN (${PARTICIPANTES})`,
    `DELETE FROM organization.packing_list_viewers
      WHERE owner_participant_id IN (${PARTICIPANTES})
         OR viewer_participant_id IN (${PARTICIPANTES})
         OR owner_participant_id IN (SELECT id FROM travel.trip_participants WHERE trip_id IN (${DONO}))
         OR viewer_participant_id IN (SELECT id FROM travel.trip_participants WHERE trip_id IN (${DONO}))`,
    `DELETE FROM organization.trip_packing_items
      WHERE trip_id IN (${DONO}) OR participant_id IN (${PARTICIPANTES})`,
    `DELETE FROM organization.shopping_items WHERE trip_id IN (${DONO}) OR created_by_user_id = $1`,
    `DELETE FROM organization.trip_documents WHERE trip_id IN (${DONO}) OR uploaded_by_user_id = $1`,
    `DELETE FROM organization.trip_links WHERE trip_id IN (${DONO}) OR created_by_user_id = $1`,
    `DELETE FROM travel.trip_invitation_tokens WHERE invitation_id IN (
       SELECT id FROM travel.trip_invitations
       WHERE trip_id IN (${DONO}) OR invited_by_user_id = $1 OR invited_user_id = $1
     )`,
    `DELETE FROM travel.trip_invitations
      WHERE trip_id IN (${DONO}) OR invited_by_user_id = $1 OR invited_user_id = $1`,
    `DELETE FROM travel.trip_ownership_transfers
      WHERE trip_id IN (${DONO}) OR from_user_id = $1 OR to_user_id = $1`,
    `DELETE FROM travel.trip_clones
      WHERE original_trip_id IN (${DONO}) OR cloned_trip_id IN (${DONO}) OR cloned_by_user_id = $1`,
    `DELETE FROM travel.trip_destinations WHERE trip_id IN (${DONO})`,
    `DELETE FROM identity.user_visited_countries WHERE user_id = $1 OR trip_id IN (${DONO})`,
    `DELETE FROM identity.user_visited_cities WHERE user_id = $1 OR trip_id IN (${DONO})`,
    `DELETE FROM travel.trip_participants WHERE trip_id IN (${DONO}) OR user_id = $1`,
    `DELETE FROM travel.trips WHERE owner_user_id = $1`,
    `DELETE FROM identity.user_sessions WHERE user_id = $1`,
    `DELETE FROM identity.user_verification_codes WHERE user_id = $1`,
    `DELETE FROM identity.user_handoff_codes WHERE user_id = $1`,
    `DELETE FROM identity.user_auth_providers WHERE user_id = $1`,
    `DELETE FROM identity.user_documents WHERE user_id = $1`,
    `DELETE FROM identity.user_preferences WHERE user_id = $1`,
    `UPDATE identity.user_profiles
        SET display_name = 'Usuário excluído',
            username = 'x' || replace($1::text, '-', ''),
            bio = NULL,
            website_url = NULL,
            home_city_label = NULL,
            avatar_storage_key = NULL,
            cover_storage_key = NULL,
            visibility = 'private',
            updated_at = now()
      WHERE user_id = $1`,
  ];
}
