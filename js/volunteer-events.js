
document.addEventListener("DOMContentLoaded", async () => {

    const grid = document.getElementById("eventsGrid");
    const loading = document.getElementById("eventsLoading");
    const errorBox = document.getElementById("eventsError");
    const search = document.getElementById("searchEvents");

    let events = [];

    function displayEvents(list) {

        grid.replaceChildren();

        if (!list.length) {
            grid.textContent = "No volunteer opportunities found.";
            return;
        }

        list.forEach(event => {

            const card = document.createElement("article");
            card.className = "event-card";

            const title = document.createElement("h2");
            title.textContent = event.event_title;

            const category = document.createElement("p");
            category.textContent = "Category: " + event.category;

            const location = document.createElement("p");
            location.textContent = "Location: " + event.location;

            const date = document.createElement("p");
            date.textContent = "Date: " +
                new Date(event.event_date).toLocaleString("en-IN");

            const capacity = document.createElement("p");
            capacity.textContent =
                "Volunteers needed: " + event.volunteer_count;

            const organizer = document.createElement("p");
            organizer.textContent =
                "Organized by: " + (event.organizer_name || "Verified NGO");

            const description = document.createElement("p");
            description.textContent = event.description;

            const button = document.createElement("button");
            button.textContent = "Apply Now";

            button.addEventListener("click", async () => {

                button.disabled = true;

                try {

                    const { data: userData, error: authError } =
                        await supabaseClient.auth.getUser();

                    if (authError) throw authError;

                    if (!userData.user) {
                        window.location.href = "login.html?mode=login";
                        return;
                    }

                    const { error } = await supabaseClient.rpc(
                        "apply_for_volunteer_event",
                        { p_event_id: event.id }
                    );

                    if (error) throw error;

                    button.textContent = "Applied ✓";
                    alert("Your application was submitted successfully!");

                } catch (err) {

                    alert(err.message || "Unable to apply.");
                    button.disabled = false;

                }
            });

            card.append(
                title,
                category,
                location,
                date,
                capacity,
                organizer,
                description,
                button
            );

            grid.appendChild(card);
        });
    }

    try {

        const { data: userData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!userData.user) {
            throw new Error("Please log in to explore opportunities.");
        }

        const { data, error } = await supabaseClient.rpc(
            "get_volunteer_events"
        );

        if (error) throw error;

        events = data || [];

        displayEvents(events);

    } catch (err) {

        errorBox.textContent = err.message;

    } finally {

        loading.hidden = true;

    }

    search.addEventListener("input", () => {

        const keyword = search.value.toLowerCase().trim();

        displayEvents(
            events.filter(event =>
                [
                    event.event_title,
                    event.category,
                    event.location,
                    event.description,
                    event.organizer_name
                ].some(value =>
                    (value || "").toLowerCase().includes(keyword)
                )
            )
        );

    });

});
