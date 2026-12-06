
(function () {
  const SUPABASE_URL =
    "https://snizypdkgpjcihjqetwg.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_av5QcEqW9iR3A0dMepPoAQ_odUrGzUw";

  if (window.vkBridge) {
    window.vkBridge.send("VKWebAppInit").catch(() => {});
  }

  const service = document.getElementById("service");

  document.querySelectorAll("[data-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      service.value = btn.dataset.service;
      document.getElementById("requestSection").scrollIntoView({
        behavior: "smooth"
      });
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

  const form = document.getElementById("requestForm");
  const notice = document.getElementById("notice");
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    notice.hidden = false;
    notice.textContent = "Отправляем заявку...";
    submitButton.disabled = true;

    const request = {
      name: document.getElementById("name").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      service: service.value,
      address: document.getElementById("address").value.trim(),
      description: document.getElementById("details").value.trim()
    };

    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/requests`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal"
          },
          body: JSON.stringify(request)
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      notice.textContent =
        "Заявка отправлена! Мы свяжемся с вами.";

      form.reset();
    } catch (error) {
      console.error("Ошибка отправки заявки:", error);
      notice.textContent =
        "Не удалось отправить заявку. Попробуйте позже.";
    } finally {
      submitButton.disabled = false;
    }
  });
})();
