import { useState } from "react";
import { getCsrfToken } from "lma-shared";

/**
 * Survey Versions Table component
 * Displays a list of survey versions with pin and publish toggles
 */
export function SurveyVersionsTable({
  surveys,
  currentVersion,
  onVersionSelect,
}) {
  const [localSurveys, setLocalSurveys] = useState(surveys);

  const handleTogglePin = async (surveyId) => {
    try {
      const response = await fetch(`/frontend/survey-edit/${surveyId}/pin`, {
        method: "POST",
        headers: {
          "X-CSRFToken": getCsrfToken(),
        },
      });

      if (response.ok) {
        // Update local state
        setLocalSurveys((prev) =>
          prev.map((survey) =>
            survey.pk === surveyId
              ? { ...survey, pinned: !survey.pinned }
              : survey,
          ),
        );
      }
    } catch (error) {
      console.error("Error toggling pin:", error);
    }
  };

  const handleTogglePublish = async (surveyId) => {
    const survey = localSurveys.find((s) => s.pk === surveyId);

    // Prevent unpublishing - published surveys cannot be unpublished
    if (survey?.published) {
      return;
    }

    if (!confirm(`Estàs segur que vols publicar aquesta versió?`)) {
      return;
    }

    try {
      const response = await fetch(
        `/frontend/survey-edit/${surveyId}/publish`,
        {
          method: "POST",
          headers: {
            "X-CSRFToken": getCsrfToken(),
          },
        },
      );

      if (response.ok) {
        // Update local state - unpublish all others and publish only this one
        setLocalSurveys((prev) =>
          prev.map((s) =>
            s.pk === surveyId
              ? { ...s, published: true }
              : { ...s, published: false },
          ),
        );
      }
    } catch (error) {
      console.error("Error toggling publish:", error);
    }
  };

  return (
    <table className="survey-versions-table">
      <thead>
        <tr>
          <th>Moment</th>
          <th>Fixada</th>
          <th>Publicada</th>
        </tr>
      </thead>
      <tbody>
        {localSurveys.map((survey) => (
          <tr
            key={survey.pk}
            className={currentVersion === survey.pk ? "current" : ""}
          >
            <td>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onVersionSelect(survey.pk);
                }}
              >
                {new Date(survey.created_on).toLocaleString()}
              </a>
            </td>
            <td
              className={`interact ${survey.pinned ? "selected" : ""}`}
              onClick={() => handleTogglePin(survey.pk)}
              style={{ cursor: "pointer" }}
            >
              📌
            </td>
            <td
              className={`interact ${survey.published ? "selected" : ""}`}
              onClick={() => handleTogglePublish(survey.pk)}
              style={{ cursor: "pointer" }}
            >
              🟢
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
