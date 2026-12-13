
(function () {
  if (
    window.vkBridge &&
    typeof window.vkBridge.send === "function"
  ) {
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
  // АДМИН-ПАНЕЛЬ

  const adminOpen = document.getElementById("adminOpen");
  const adminLogin = document.getElementById("adminLogin");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const adminMessage = document.getElementById("adminMessage");
  const adminPanel = document.getElementById("adminPanel");
  const adminLogout = document.getElementById("adminLogout");
  const requestsList = document.getElementById("requestsList");

  if (adminOpen && adminLoginForm && adminPanel && requestsList) {

    adminOpen.addEventListener("click", () => {
      adminLogin.hidden = !adminLogin.hidden;
    });

    adminLoginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      adminMessage.textContent = "Выполняется вход...";

      const email = document.getElementById("adminEmail").value.trim();
      const password = document.getElementById("adminPassword").value;

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        adminMessage.textContent = "Ошибка входа: " + error.message;
        return;
      }

      adminMessage.textContent = "Вход выполнен!";
      adminLogin.hidden = true;
      adminPanel.hidden = false;
      adminOpen.hidden = true;

      loadRequests();
    });

    async function loadRequests() {
      requestsList.textContent = "Загружаем заявки...";

      const { data, error } = await supabase
        .from("requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        requestsList.textContent = "Ошибка загрузки: " + error.message;
        return;
      }

      if (!data || data.length === 0) {
        requestsList.textContent = "Заявок пока нет.";
        return;
      }

      const safe = (value) => String(value ?? "").replace(
        /[&<>"']/g,
        (char) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;"
        })[char]
      );

      requestsList.innerHTML = data.map((r) => `
        <div class="request-card">
          <h3>${safe(r.name)}</h3>
          <p>Телефон: ${safe(r.phone)}</p>
          <p>Услуга: ${safe(r.service)}</p>
          <p>Адрес: ${safe(r.address)}</p>
          <p>Описание: ${safe(r.description)}</p>
          <p>Дата: ${safe(r.created_at)}</p>

          <label>
            Статус:
            <select data-request-status="${safe(r.id)}">
              <option value="new" ${r.status === "new" ? "selected" : ""}>Новая</option>
              <option value="in_progress" ${r.status === "in_progress" ? "selected" : ""}>В работе</option>
              <option value="completed" ${r.status === "completed" ? "selected" : ""}>Выполнена</option>
              <option value="cancelled" ${r.status === "cancelled" ? "selected" : ""}>Отменена</option>
            </select>
          </label>
                    <button type="button" data-request-delete="${safe(r.id)}">
            Удалить заявку
          </button>
        </div>
      `).join("");

      requestsList.querySelectorAll("[data-request-status]").forEach((select) => {
        select.addEventListener("change", async () => {
          const { error } = await supabase
            .from("requests")
            .update({ status: select.value })
            .eq("id", select.dataset.requestStatus);

          if (error) {
            alert("Не удалось изменить статус: " + error.message);
            return;
          }

          alert("Статус заявки обновлён!");
        });
      });
    
          requestsList.querySelectorAll("[data-request-delete]").forEach((button) => {
        button.addEventListener("click", async () => {
          alert("Нажатие кнопки работает!");
          
          if (!confirm("Точно удалить эту заявку?")) return;

          const { error } = await supabase
            .from("requests")
            .delete()
            .eq("id", button.dataset.requestDelete);

          if (error) {
            alert("Ошибка удаления: " + error.message);
            return;
          }

          alert("Заявка удалена!");
          loadRequests();
        });
      });

    adminLogout.addEventListener("click", async () => {
      await supabase.auth.signOut();
      adminPanel.hidden = true;
      adminOpen.hidden = false;
      adminLogin.hidden = true;
      adminMessage.textContent = "";
    });
  } })();
