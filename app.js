(function(){
  try { if (window.vkBridge) window.vkBridge.send('VKWebAppInit'); } catch(e) {}
  const service = document.getElementById('service');
  document.querySelectorAll('[data-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      service.value = btn.dataset.service;
      document.getElementById('requestSection').scrollIntoView({behavior:'smooth'});
    });
  });
  document.getElementById('openRequest').addEventListener('click', () => {
    document.getElementById('requestSection').scrollIntoView({behavior:'smooth'});
    service.focus();
  });
  document.getElementById('masterInfo').addEventListener('click', () => {
    document.getElementById('masterHint').hidden = false;
  });
  document.getElementById('requestForm').addEventListener('submit', function(e){
    e.preventDefault();
    const notice = document.getElementById('notice');
    notice.hidden = false;
    notice.textContent = 'Форма работает в демонстрационном режиме. После подключения базы данных заявка будет сохраняться и появляться в вашем кабинете администратора. Сейчас она не отправлена.';
  });
})();