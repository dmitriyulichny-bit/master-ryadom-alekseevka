
(function () { 
  if (window.vkBridge) {
  window.vkBridge.send("VKWebAppInit")
    .catch(console.error);
}
  const SUPABASE_URL = "https://snizvpdkgpjcihjqetwg.supabase.co";
  const SUPABASE_KEY = "sb_publishable_av5QcEqW9iR3A0dMepPoAQ_odUrGzUw";

  const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  const service = document.getElementById("service");

  document.querySelectorAll("[data-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      service.value = btn.dataset.service;
      document.getElementById("requestSection").scrollIntoView({
        behavior: "smooth"
      });
      service.focus();
    });
  });

  document.getElementById("openRequest").addEventListener("click", () => {
    document.getElementById("requestSection").scrollIntoView({
      behavior: "smooth"
    });
    service.focus();
  });

  document.getElementById("masterInfo").addEventListener("click", () => {
    const hint = document.getElementById("masterHint");
    hint.hidden = !hint.hidden;
  });

  document.getElementById("requestForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const notice = document.getElementById("notice");
    notice.hidden = false;
    notice.textContent = "Отправляем заявку...";

    const request = {
      name: document.getElementById("name").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      service: service.value,
      address: document.getElementById("address").value.trim(),
      description: document.getElementById("details").value.trim(),
      status: "new"
    };

    const { error } = await supabase
      .from("requests")
      .insert([request]);

    if (error) {
      notice.textContent = "Ошибка отправки: " + error.message;
      return;
    }

    notice.textContent = "Заявка успешно отправлена! Мы скоро с вами свяжемся.";
    document.getElementById("requestForm").reset();
  });
})();
