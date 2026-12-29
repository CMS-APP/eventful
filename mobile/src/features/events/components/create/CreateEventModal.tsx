import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import React, { useCallback, useEffect, useState } from "react";

import { Animated } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { EventsStackParamList } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { EventDateTimeRangeEditor } from "@/features/events/components/edit/components/EventDateTimeRangeEditor";
import { trackEventCreated } from "@/services/analytics/events";
import { createEventInDatabase } from "@/services/firebase/event";
import { maybeRequestReview } from "@/services/review/review";
import { UserState } from "@/store/UserSlice";
import { Event, NewEvent } from "@/types/Event";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

interface CreateEventModalProps {
  showModal: boolean;
  setShowModal: (showModal: boolean) => void;
}

function getDefaultEventDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setMinutes(date.getMinutes() + 5 - (date.getMinutes() % 5));
  return date;
}

export function CreateEventModal({
  showModal,
  setShowModal
}: CreateEventModalProps) {
  const { t } = useTranslation();
  const userId = useSelector((state: UserState) => state.uid);
  const [eventName, setEventName] = useState("");
  const [draftEvent, setDraftEvent] = useState<Event>(() =>
    NewEvent(getDefaultEventDate(), userId, "")
  );
  const fadeAnim = useState(new Animated.Value(0))[0];
  const navigation =
    useNavigation() as StackNavigationProp<EventsStackParamList>;

  const createEvent = useCallback(async () => {
    try {
      const event: Event = {
        ...draftEvent,
        name: eventName.trim(),
        userId
      };

      setEventName("");
      setShowModal(false);

      await createEventInDatabase(event);
      trackEventCreated();
      maybeRequestReview();

      navigation.navigate("EventEdit", { event });
    } catch (error) {
      logError("Error Creating Event", error);
      showErrorToast(t("events.createEvent.errorCreating"));
    }
  }, [draftEvent, eventName, userId, navigation, setShowModal, t]);

  const [prevShowModal, setPrevShowModal] = useState(showModal);
  if (showModal !== prevShowModal) {
    setPrevShowModal(showModal);
    if (showModal) {
      setEventName("");
      setDraftEvent(NewEvent(getDefaultEventDate(), userId, ""));
    }
  }

  useEffect(() => {
    if (!showModal) return;
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true
    }).start();
  }, [showModal, fadeAnim]);

  return (
    <ModalView
      show={showModal}
      setShow={setShowModal}
      backgroundColor={colors.white}
      borderColor={colors.lightGray + "40"}
    >
      <Text type="header" color={colors.black}>
        {t("events.createEvent.title")}
      </Text>

      <Input
        placeholder={t("events.createEvent.nameHint")}
        label={t("events.createEvent.namePlaceholder")}
        value={eventName}
        onChangeText={setEventName}
      />

      <EventDateTimeRangeEditor
        event={draftEvent}
        setEvent={setDraftEvent}
        handleSaveChanges={() => {}}
        showSaveChanges={false}
      />

      <Button
        text={t("events.createEvent.createButton")}
        onPress={createEvent}
        disabled={eventName.trim().length === 0}
        color={colors.primary}
        textColor={colors.white}
        leadingIcon="plus"
      />
    </ModalView>
  );
}
