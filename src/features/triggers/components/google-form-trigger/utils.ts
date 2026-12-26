export const generateGoogleFormScript = (
  webhookUrl: string,
) => `function onFormSubmit(e) {
  var formResponse = e.response;
  var itemResponses = formResponse.getItemResponses();

  var responses = {};
  for (var i = 0; i < itemResponses.length; i++) {
    var itemResponse = itemResponses[i];
    responses[itemResponse.getItem().getTitle()] = itemResponse.getResponse();
  }

  var payload = {
    formId: e.source.getId(),
    formTitle: e.source.getTitle(),
    responseId: formResponse.getId(),
    timestamp: formResponse.getTimestamp(),
    respondentEmail: formResponse.getRespondentEmail(),
    responses: responses
  };

  // Replace with the same GOOGLE_FORM_WEBHOOK_SECRET configured in your Relay .env
  var WEBHOOK_SECRET = 'REPLACE_WITH_YOUR_GOOGLE_FORM_WEBHOOK_SECRET';
  var WEBHOOK_URL = '${webhookUrl}';

  var options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-relay-secret': WEBHOOK_SECRET
    },
    payload: JSON.stringify(payload)
  };

  try {
    UrlFetchApp.fetch(WEBHOOK_URL, options);
  } catch (error) {
    console.error('Relay webhook failed:', error);
  }
}`;
