export const apibaseurl = "http://localhost:8001";
export const helpApiBaseUrl = "http://localhost:8002";

export const imgurl =
  "https://cdn-icons-png.flaticon.com/512/";

export function callApi(
    method,
    url,
    data,
    headers,
    responseHandler
) {

    let options = {

        method: method,

        headers: {
            "Content-Type": "application/json",
            ...headers
        }

    };

    if (
        method !== "GET" &&
        data !== null
    ) {

        options.body =
            JSON.stringify(data);
    }

    fetch(url, options)

        .then(async (response) => {

            let responseData;

            try {

                responseData =
                    await response.json();

            } catch {

                responseData =
                    await response.text();
            }

            responseHandler({
                code: response.status,
                data: responseData,
                message: responseData
            });

        })

        .catch((error) => {

            console.log(error);

            responseHandler({
                code: 500,
                message: "Server Error"
            });

        });
}
